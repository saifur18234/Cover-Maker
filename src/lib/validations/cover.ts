import { z } from "zod";

export const templateIdSchema = z.enum([
  "classic",
  "elegant",
  "minimal",
  "minimalist",
]);
export const institutionTypeSchema = z.enum(["college", "university"]);

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id.");

/** Text fields shared by Cover documents and Generation coverData snapshots. */
export const coverDataSchema = z.object({
  institutionType: institutionTypeSchema,
  institutionName: z.string().trim().min(1).max(200),
  department: z.string().trim().min(1).max(200),
  examTitle: z.string().trim().min(1).max(200),
  // The Create Cover form lets these stay blank (the PDF renders a
  // placeholder line), so they are allowed to be empty strings here.
  courseName: z.string().trim().max(200),
  courseCode: z.string().trim().max(50),
  submittedTo: z.string().trim().max(200),
  teacherDesignation: z.string().trim().max(200).optional(),
  studentName: z.string().trim().max(200),
  roll: z.string().trim().max(50),
  registration: z.string().trim().max(50),
  session: z.string().trim().max(50),
  mobile: z.string().trim().max(30).optional(),
  // Only http(s) URLs are stored; uploaded logos (data URLs) are never
  // persisted in the database.
  logoUrl: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => /^https?:\/\//i.test(value), {
      message: "logoUrl must be an http(s) URL.",
    })
    .optional(),
});

export const createCoverSchema = coverDataSchema.extend({
  templateId: templateIdSchema,
});

/** Partial update: every field optional, at least one required. */
export const updateCoverSchema = coverDataSchema
  .partial()
  .extend({ templateId: templateIdSchema.optional() })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided.",
  });

export type CoverDataInput = z.infer<typeof coverDataSchema>;
export type CreateCoverInput = z.infer<typeof createCoverSchema>;
export type UpdateCoverInput = z.infer<typeof updateCoverSchema>;
