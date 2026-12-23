import { z } from "zod";

export const feedbackStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const createFeedbackSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  message: z.string().trim().min(3).max(2000),
  rating: z.number().int().min(1).max(5).optional(),
});

/** Admin update: approve/reject and/or set (or edit) the admin reply. */
export const updateFeedbackSchema = z
  .object({
    status: feedbackStatusSchema.optional(),
    adminReply: z.string().trim().min(1).max(2000).optional(),
  })
  .refine((value) => value.status !== undefined || value.adminReply !== undefined, {
    message: "Provide a status and/or an admin reply.",
  });

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
export type UpdateFeedbackInput = z.infer<typeof updateFeedbackSchema>;
