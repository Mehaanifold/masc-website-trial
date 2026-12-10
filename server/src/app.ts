import express, { type Request, type Response } from "express";

import compression from "compression";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

const isBinaryExportRoute = (req: Request) =>
  /^\/events\/[^/]+\/(register|attended)$/.test(req.path) || /^\/feedbacks\/[^/]+$/.test(req.path);

app.use(
  compression({
    filter: (req, res) => {
      if (req.headers["x-no-compression"] || isBinaryExportRoute(req)) {
        return false;
      }
      const contentType = String(res.getHeader("Content-Type") || "");
      if (contentType.includes("spreadsheetml") || contentType.includes("octet-stream")) {
        return false;
      }
      return compression.filter(req, res);
    },
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({
  limit: "10mb",
  extended: true
}));

const normalizeOrigin = (url?: string) => url?.trim().replace(/\/+$/, "");

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => normalizeOrigin(origin))
  .filter((origin): origin is string => Boolean(origin));

const defaultAllowedOrigins = [
  "https://masc-website-trial.vercel.app",
  "https://masc-website-trial-f4lkohoca-rayzoc24s-projects.vercel.app",
];

for (const origin of defaultAllowedOrigins) {
  if (!allowedOrigins.includes(origin)) {
    allowedOrigins.push(origin);
  }
}

if (process.env.STATUS === "DEV" && !allowedOrigins.includes("http://localhost:3000")) {
  allowedOrigins.push("http://localhost:3000");
}

// Automatically allow Vercel preview URLs for any *.vercel.app project listed in CLIENT_URL or masc-website-trial
const vercelPreviewRegexes = allowedOrigins
  .map((origin) => {
    try {
      const { protocol, hostname } = new URL(origin);
      if (protocol === "https:" && hostname.endsWith(".vercel.app")) {
        const projectSlug = hostname
          .replace(/\.vercel\.app$/, "")
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`^https:\\/\\/${projectSlug}-[a-z0-9-]+\\.vercel\\.app$`, "i");
      }
    } catch {
      return null;
    }
    return null;
  })
  .filter((re): re is RegExp => Boolean(re));

const isOriginAllowed = (origin: string) => {
  const normalized = normalizeOrigin(origin);
  if (!normalized) return false;
  if (allowedOrigins.includes(normalized)) return true;
  return vercelPreviewRegexes.some((re) => re.test(normalized));
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);

app.use(cookieParser());

app.use(
  morgan(
    "\x1b[36m:date[web]\x1b[0m \x1b[33m:method\x1b[0m (\x1b[34m:url\x1b[0m) Status[\x1b[32m:status\x1b[0m] - [\x1b[35m:response-time ms\x1b[0m]",
  ),
);

import { errorHandler } from "./middlewares/errorHandler.ts";

import AuthRouter from "./routes/auth.routes.ts";
import EventsRouter from "./routes/event.routes.ts";
import FeedbackRouter from "./routes/feedback.routes.ts";
import BlogRouter from "./routes/blog.routes.ts";
import HeroSkyRouter from "./routes/hero-sky.routes.ts";

app.get("/", (req: Request, res: Response) => {
  res.send("server is up!!");
});

import { Event } from "./models/events.model.ts";
import { User } from "./models/user.model.ts";
import asyncHandler from "./utils/asyncHandler.ts";
import { checkAuth } from "./middlewares/auth.middleware.ts";
import uploadImage, { upload } from "./utils/supabse.ts";
import { getTeamJson, uploadTeamJson } from "./utils/teams.ts";

app.get(
  "/stats",
  asyncHandler(async (req: Request, res: Response) => {
    const [eventCount, userCount] = await Promise.all([Event.countDocuments(), User.countDocuments()]);

    res.status(200).json({ eventCount, userCount, message: "stats fetched successfully" });
  }),
);

app.use("/auth", AuthRouter);
app.use("/events", EventsRouter);
app.use("/feedbacks", FeedbackRouter);

app.use("/blogs", BlogRouter);
app.use("/hero-sky", HeroSkyRouter);

app.post("/image-to-url", checkAuth, upload.single("image"), uploadImage);

app.get("/teams", getTeamJson);
app.put("/teams", checkAuth, uploadTeamJson);

app.use(errorHandler);

export default app;
