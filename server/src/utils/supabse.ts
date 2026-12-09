import { createClient } from "@supabase/supabase-js";
import multer from "multer";
import type { Request, Response } from "express";
import { NOT_FOUND, UNAUTHORIZED } from "../constants/status-codes";
import ApiError from "./apiError";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { User } from "../models/user.model";

const getSupabaseClient = () => {
  const rawUrl = (process.env.SUPABASE_URL || "").trim().replace(/\.supabase\.*$/, ".supabase.co");
  const key = (process.env.SUPABASE_SECRET_KEY || "").trim();
  return createClient(rawUrl, key);
};

export const upload = multer({
  storage: multer.memoryStorage(),
});

const getBucketName = () => (process.env.SUPABASE_BUCKET_NAME || "").trim() || "masc";

const sanitizeSegment = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const sanitizeFolderPath = (rawPath: unknown) => {
  if (typeof rawPath !== "string") return "misc";
  const segments = rawPath
    .split("/")
    .map((segment) => sanitizeSegment(segment))
    .filter(Boolean);
  return segments.length > 0 ? segments.join("/") : "misc";
};

const sanitizeFileName = (originalName: string) => {
  const trimmed = originalName.trim();
  const lastDot = trimmed.lastIndexOf(".");
  const hasExt = lastDot > 0 && lastDot < trimmed.length - 1;
  const rawBase = hasExt ? trimmed.slice(0, lastDot) : trimmed;
  const rawExt = hasExt ? trimmed.slice(lastDot + 1) : "";

  const safeBase = sanitizeSegment(rawBase) || "image";
  const safeExt = rawExt.toLowerCase().replace(/[^a-z0-9]/g, "");

  return safeExt ? `${safeBase}.${safeExt}` : safeBase;
};

const uploadImage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { path } = req.body;

    if (!req.user || !req.user.userID) throw new ApiError(UNAUTHORIZED, "unauthorized to perform this action");
    const { userID } = req.user;

    if (!userID) throw new ApiError(UNAUTHORIZED, "Bad request, userID is missing");

    // check if authenticated user is in the organization
    const user = await User.findById(userID);
    if (!user) throw new ApiError(NOT_FOUND, "invalid token provided, failed to fetch user");

    const userAuthorised = ["ADMIN", "ORGANIZOR"].includes(user.role);
    if (!userAuthorised) throw new ApiError(UNAUTHORIZED, "access denied, you arent authorised to perform this action");

    if (!req.file) {
      return res.status(400).json({
        message: "Image is required",
      });
    }

    const folderPath = sanitizeFolderPath(path);
    const safeFileName = sanitizeFileName(req.file.originalname);
    const fileName = `${folderPath}/${crypto.randomUUID()}-${safeFileName}`;
    const supabase = getSupabaseClient();
    const bucketName = getBucketName();

    const { error } = await supabase.storage
      .from(bucketName) // Bucket name
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      });

    if (error) {
      console.error("Supabase Storage upload error:", error);
      return res.status(500).json({
        message: error.message,
      });
    }

    const { data } = supabase.storage.from(bucketName).getPublicUrl(fileName);

    return res.status(200).json({
      url: data.publicUrl,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: error.message || "Failed to upload image",
    });
  }
};

export default uploadImage;
