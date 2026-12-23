import { z } from "zod";
import { institutionTypeSchema, templateIdSchema } from "@/lib/validations/cover";

export const createTemplateSchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: templateIdSchema,
  description: z.string().trim().min(1).max(500),
  previewImage: z.string().trim().max(2048).optional(),
  isActive: z.boolean().optional(),
  institutionTypes: z.array(institutionTypeSchema).min(1).optional(),
});

export const updateTemplateSchema = createTemplateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided.",
  });

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
