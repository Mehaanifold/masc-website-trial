import z from "zod";

const isValidCalendarDate = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match || value.startsWith("0000-")) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
};

const SINGLE_TIME_12H = /^(0[1-9]|1[0-2]):([0-5]\d)\s(AM|PM)$/;
const SINGLE_TIME_24H = /^([01]\d|2[0-3]):([0-5]\d)$/;

const toMinutes = (part: string): number | null => {
  const m12 = SINGLE_TIME_12H.exec(part);
  if (m12) {
    let hour = Number(m12[1]);
    const minute = Number(m12[2]);
    const period = m12[3];
    if (period === "AM" && hour === 12) hour = 0;
    else if (period === "PM" && hour !== 12) hour += 12;
    return hour * 60 + minute;
  }

  const m24 = SINGLE_TIME_24H.exec(part);
  if (m24) {
    return Number(m24[1]) * 60 + Number(m24[2]);
  }

  return null;
};

const isValidEventTime = (value: string) => {
  const parts = value
    .trim()
    .split(/\s-\s/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 1 && parts[0]) {
    return toMinutes(parts[0]) !== null;
  }
  if (parts.length === 2 && parts[0] && parts[1]) {
    const startMins = toMinutes(parts[0]);
    const endMins = toMinutes(parts[1]);
    return startMins !== null && endMins !== null && endMins > startMins;
  }
  return false;
};

const eventDateSchema = z
  .string()
  .trim()
  .refine(isValidCalendarDate, "Date must be a valid YYYY-MM-DD date (e.g. 2026-12-02)");

const eventTimeSchema = z
  .string()
  .trim()
  .refine(isValidEventTime, "Time must be a valid time or range (e.g. 10:00 AM or 10:00 AM - 04:00 PM)");

const hostEventSchema = z.object({
  // event info
  title: z.string().min(2),
  banner: z.string().min(1),
  date: eventDateSchema,
  feedbackLink : z.string().url(),

  time: eventTimeSchema,
  venue: z.string().min(1),
  speakers: z.array(z.string().min(1)).min(1),
  description: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1).max(5),
  externalLinks: z.array(z.object({ name: z.string().min(1), link: z.string().url() })).max(5),

  //filters
  allowedYears: z.array(z.string().min(1)).optional(),
  allowedDepartments: z.array(z.string().min(1)).optional(),
  allowedDivisions: z.array(z.string().min(1)).optional(),
});

const updateEventSchema = z.object({
  // event info that may change
  title: z.string().min(2).optional(),
  slug: z.string().min(2).optional(),
  banner: z.string().min(1).optional(),
  date: eventDateSchema.optional(),
  feedbackLink : z.string().url().optional(),

  time: eventTimeSchema.optional(),
  venue: z.string().min(1).optional(),
  speakers: z.array(z.string().min(1)).min(1).optional(),
  description: z.string().min(1).optional(),
  tags: z.array(z.string().min(1)).min(1).max(5).optional(),
  externalLinks: z
    .array(z.object({ name: z.string().min(1), link: z.string().url() }))
    .max(5)
    .optional(),

  //bools to hide/show certain action for the user
  canRegister: z.boolean().optional(),
  canFeedback: z.boolean().optional(),
  isPublic: z.boolean().optional(),

  //filters
  allowedYears: z.array(z.string().min(1)).optional(),
  allowedDepartments: z.array(z.string().min(1)).optional(),
  allowedDivisions: z.array(z.string().min(1)).optional(),
});

const registerStudentSchema = z.object({
  moodleID: z.string().regex(/^\d{8}$/, "Moodle ID must be exactly 8 digits"),
  eventID: z.string(),
});

const addAttendedStudentSchema = z.object({
  moodleID: z.string().regex(/^\d{8}$/, "Moodle ID must be exactly 8 digits"),
  eventID: z.string(),
});

const getListSchema = z.object({
  eventID: z.string(),
});

const getMarkedAttendanceDataSchema = z.object({
  eventID: z.string(),
});

const searchEventStudentsQuerySchema = z.object({
  q: z.string().trim().min(1, "Search query is required").max(100),
});

export {
  hostEventSchema,
  updateEventSchema,
  registerStudentSchema,
  addAttendedStudentSchema,
  getListSchema,
  getMarkedAttendanceDataSchema,
  searchEventStudentsQuerySchema,
};
