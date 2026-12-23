import { z } from "zod";
import { objectIdSchema } from "@/lib/validations/cover";

export const createDeleteRequestSchema = z.object({
  targetType: z.enum(["cover", "generation"]),
  targetId: objectIdSchema,
  reason: z.string().trim().max(500).optional(),
});

export const reviewDeleteRequestSchema = z.object({
  adminNote: z.string().trim().max(500).optional(),
});

export type CreateDeleteRequestInput = z.infer<typeof createDeleteRequestSchema>;
export type ReviewDeleteRequestInput = z.infer<typeof reviewDeleteRequestSchema>;
