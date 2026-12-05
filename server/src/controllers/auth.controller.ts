import type { Request, Response } from "express";
import { User } from "../models/user.model";
import asyncHandler from "../utils/asyncHandler";
import {
  findSchema,
  loginSchema,
  registerSchema,
  searchUsersSchema,
  updateSchema,
  updateUserRoleSchema,
} from "./auth.schema";
import ApiError from "../utils/apiError";

import jwt from "jsonwebtoken";
import { BAD_REQUEST, CONFLICT, NOT_FOUND, OK, UNAUTHORIZED } from "../constants/status-codes";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { hashPassword } from "../utils/bcrypt";
import { isAdmin } from "../utils/roles";

const getAuthCookieOptions = () => {
  const isProd = process.env.STATUS !== "DEV";
  return {
    httpOnly: false,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };
};

const registerController = asyncHandler(async (req: Request, res: Response) => {
  // let zod validate the payload
  const { moodleID, name, password, department, division, year } = registerSchema.parse(req.body);

  // check if the user alreadu exists
  const isMoodleTaken = await User.findOne({ moodleID });

  if (isMoodleTaken) throw new ApiError(409, "moodleID is already in use");

  // create the user
  const user = await User.create({ moodleID, name, password, department, division, year });

  // create a token
  const token = jwt.sign({ userID: user._id }, process.env.JWT_SECRET!, { expiresIn: "24hr" });

  // set token
  res.cookie("jwt", token, getAuthCookieOptions());

  // final response
  res.status(OK).json({ message: "user created successfully", user, success: true, token });
});

const loginController = asyncHandler(async (req: Request, res: Response) => {
  // let zod validate the payload
  const { moodleID, password } = loginSchema.parse(req.body);

  // check if such user exist
  const userExist = await User.findOne({ moodleID }).populate([
    {
      path: "registeredEvents",
      select: "_id title slug",
    },
    {
      path: "likedBlogs",
      select: "_id title slug writtenBy description",
    },
  ]);

  if (!userExist) throw new ApiError(CONFLICT, "Invalid username or password");

  // commpare the password
  const validPassword = await userExist.comparePassword(password);

  if (!validPassword) throw new ApiError(CONFLICT, "Invalid username or password");

  // create a token
  const token = jwt.sign({ userID: userExist._id }, process.env.JWT_SECRET!, { expiresIn: "24hr" });

  // set token
  res.cookie("jwt", token, getAuthCookieOptions());

  res.status(OK).json({ message: "user logged in", userExist, success: true, token });
});

const getUserAuthenticated = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  // get the authenticated user payload
  if (!req.user || !req.user.userID) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");
  const { userID } = req.user;
  if (!userID) throw new ApiError(UNAUTHORIZED, "Bad request, userID is missing");

  // check if user is has the organizor role
  const user = await User.findById(userID).populate([
    {
      path: "registeredEvents",
      select: "_id title slug",
    },
    {
      path: "likedBlogs",
      select: "_id title slug writtenBy description",
    },
  ]);

  if (!user) throw new ApiError(NOT_FOUND, "invalid token provided, failed to fetch user");

  res.status(OK).json({ user, message: "user authenticated successfully", success: true });
});

const findUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user || !req.user.userID) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  // validate the moodleID
  const { moodleID } = findSchema.parse(req.params);

  // get the userID from req.user
  const { userID } = req.user;
  if (!userID) throw new ApiError(UNAUTHORIZED, "Bad request, userID is missing");

  // fetch the user
  const adminUser = await User.findById(userID);
  if (!adminUser) throw new ApiError(BAD_REQUEST, "invalid usedID provided");

  // check if user is Admin
  if (!isAdmin(adminUser.role)) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  // fetch the requested user using moodleID
  const user = await User.findOne({ moodleID });
  if (!user) throw new ApiError(NOT_FOUND, "user does not exist with this moodleID");

  // response with the user doc
  res.status(OK).json({ message: "user fetched successfully", success: true, user });
});

const searchUsers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user || !req.user.userID) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  const { q } = searchUsersSchema.parse(req.query);

  const adminUser = await User.findById(req.user.userID);
  if (!adminUser) throw new ApiError(BAD_REQUEST, "invalid usedID provided");
  if (!isAdmin(adminUser.role)) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const containsRegex = new RegExp(escapedQuery, "i");
  const lowerQ = q.toLowerCase();

  const candidates = await User.find({
    $or: [{ name: containsRegex }, { moodleID: containsRegex }],
  })
    .select("-password")
    .sort({ name: 1 })
    .limit(30);

  // Rank prefix ("starting with") matches first, then word-start matches, then substring matches
  const scoreMatch = (u: { name: string; moodleID: string }) => {
    const nameLower = (u.name || "").toLowerCase();
    const idLower = (u.moodleID || "").toLowerCase();
    if (nameLower.startsWith(lowerQ) || idLower.startsWith(lowerQ)) return 0;
    if (nameLower.split(/\s+/).some((part) => part.startsWith(lowerQ))) return 1;
    return 2;
  };

  const users = [...candidates]
    .sort((a, b) => scoreMatch(a) - scoreMatch(b) || a.name.localeCompare(b.name))
    .slice(0, 12);

  res.status(OK).json({ message: "users fetched successfully", success: true, users });
});

const updateUserInfo = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user || !req.user.userID) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  // validate the payload
  const data = updateSchema.parse(req.body);

  // get the userID from req.user
  const { userID } = req.user;
  if (!userID) throw new ApiError(UNAUTHORIZED, "Bad request, userID is missing");

  // fetch the user
  const currentUser = await User.findById(userID);
  if (!currentUser) throw new ApiError(BAD_REQUEST, "invalid usedID provided");

  // if current user is trying to update himself then allow else check admin
  const isUpdatingOwnDoc = currentUser.moodleID === data.moodleID;

  //check if user is trying to update the password
  if (data.password) {
    //hash the new string password
    data.password = await hashPassword(data.password);
  }

  if (!isAdmin(currentUser.role) && !isUpdatingOwnDoc)
    throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  // update the user
  const newUser = await User.findOneAndUpdate({ moodleID: data.moodleID }, data).populate({
    path: "registeredEvents",
    select: "_id title slug",
  });

  // response
  res.status(OK).json({ message: "updated user data", success: true, user: newUser });
});

const updateUserRole = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user || !req.user.userID) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  // parse the req body
  const { moodleID, role } = updateUserRoleSchema.parse(req.body);

  // get the autheticated user's id
  const { userID } = req.user;
  if (!userID) throw new ApiError(BAD_REQUEST, "Bad request, User ID is missing");

  // fetch the autheticated user
  const autheticatedUser = await User.findById(userID);
  if (!autheticatedUser) throw new ApiError(BAD_REQUEST, "Invalid userID provided");

  // check if authenticated user is an admin
  if (!isAdmin(autheticatedUser.role)) throw new ApiError(UNAUTHORIZED, "Unauthorized To Perform Action");

  // if yes allow him to set roles for others
  const updatedUser = await User.findOneAndUpdate({ moodleID }, { role });
  if (!updatedUser) throw new ApiError(BAD_REQUEST, "Failed to update role");

  res.status(OK).json({ message: `${updatedUser.name} is an ${role} now.`, success: true, user: updatedUser });
});

const findMembers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user || !req.user.userID) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  // get the userID from req.user
  const { userID } = req.user;
  if (!userID) throw new ApiError(UNAUTHORIZED, "Bad request, userID is missing");

  // fetch the user
  const adminUser = await User.findById(userID);
  if (!adminUser) throw new ApiError(BAD_REQUEST, "invalid usedID provided");

  // check if user is Admin
  if (!isAdmin(adminUser.role)) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");

  // fetch the requested user using moodleID
  const members = await User.find({ role: { $ne: "USER" } });

  // response with the user doc
  res.status(OK).json({ message: "user fetched successfully", success: true, members });
});

export {
  registerController,
  loginController,
  getUserAuthenticated,
  findUser,
  searchUsers,
  updateUserInfo,
  updateUserRole,
  findMembers,
};
