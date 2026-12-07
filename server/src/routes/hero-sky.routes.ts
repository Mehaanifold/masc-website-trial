import { Router } from "express";
import mongoose, { Schema } from "mongoose";
import { BAD_REQUEST, FORBIDDEN } from "../constants/status-codes.ts";
import { checkAuth, type AuthenticatedRequest } from "../middlewares/auth.middleware.ts";
import { User } from "../models/user.model.ts";
import ApiError from "../utils/apiError.ts";
import asyncHandler from "../utils/asyncHandler.ts";
import { isAdmin } from "../utils/roles.ts";

const HeroSkySetting = mongoose.model("HeroSkySetting", new Schema({
  _id: { type: String, required: true },
  date: { type: String, default: null },
}));
const settingId = "featured-hero-sky";
const router = Router();

router.get("/", asyncHandler(async (_req, res) => {
  const setting = await HeroSkySetting.findById(settingId).lean();
  res.set("Cache-Control", "no-store").json({ date: setting?.date ?? null });
}));

router.put("/", checkAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const user = await User.findById(req.user?.userID).select("role").lean();
  if (!user || !isAdmin(user.role)) throw new ApiError(FORBIDDEN, "Only admins can set the featured sky date.");

  const date: unknown = req.body?.date;
  if (date !== null) {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000-")) {
      throw new ApiError(BAD_REQUEST, "Choose a valid calendar date.");
    }
    const time = new Date(`${date}T21:00:00+05:30`);
    if (Number.isNaN(time.getTime()) || time.toISOString().slice(0, 10) !== date) {
      throw new ApiError(BAD_REQUEST, "Choose a valid calendar date.");
    }
  }

  await HeroSkySetting.updateOne({ _id: settingId }, { $set: { date } }, { upsert: true });
  res.json({ date });
}));

export default router;
