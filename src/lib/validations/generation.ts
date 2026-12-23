import { z } from "zod";
import { coverDataSchema, objectIdSchema, templateIdSchema } from "@/lib/validations/cover";

export const createGenerationSchema = z.object({
  templateId: templateIdSchema,
  coverData: coverDataSchema,
  coverId: objectIdSchema.optional(),
  /**
   * Client-generated key (one per PDF generation) so a retry of the same
   * POST cannot create a duplicate Generation record.
   */
  idempotencyKey: z
    .string()
    .regex(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
      "Invalid idempotencyKey.",
    )
    .optional(),
});

export type CreateGenerationInput = z.infer<typeof createGenerationSchema>;
