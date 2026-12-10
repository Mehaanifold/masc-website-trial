import z from "zod";

const hostEventSchema = z.object({
  // event info
  title: z.string().min(2),
  banner: z.string().min(1),
  date: z.string().min(2),
  feedbackLink : z.string().url(),

  time: z.string().min(1),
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
  date: z.string().min(2).optional(),
  feedbackLink : z.string().url().optional(),

  time: z.string().min(1).optional(),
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
