import { z } from "zod";

/**
 * Saved academic information fields. All optional so the dashboard form
 * (and the Create page "save as default" action) can send partial
 * updates; unknown keys are stripped and ownership fields can never be
 * supplied by the client.
 */
export const studentInfoSchema = z.object({
  studentName: z.string().trim().max(100).optional(),
  roll: z.string().trim().max(50).optional(),
  registration: z.string().trim().max(50).optional(),
  session: z.string().trim().max(50).optional(),
  institutionName: z.string().trim().max(200).optional(),
  department: z.string().trim().max(200).optional(),
});

export type StudentInfoInput = z.infer<typeof studentInfoSchema>;
