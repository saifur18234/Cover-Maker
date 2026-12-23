import { resolveOwner } from "@/lib/owner";
import { createGenerationSchema } from "@/lib/validations/generation";
import {
  createGeneration,
  listGenerations,
} from "@/services/generationService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";
import { clientIp, rateLimitExceeded } from "@/lib/rate-limit";
import { templateIdSchema } from "@/lib/validations/cover";

/** GET /api/generations — the owner's generation history (paginated). */
export async function GET(request: Request) {
  try {
    const owner = await resolveOwner();
    const searchParams = new URL(request.url).searchParams;
    const pagination = parsePagination(searchParams);

    const rawTemplate = searchParams.get("templateId");
    const templateId = rawTemplate
      ? templateIdSchema.parse(rawTemplate)
      : undefined;

    const { items, total } = await listGenerations(owner, pagination, templateId);
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * POST /api/generations — record one successful PDF generation.
 * The client must call this only after the PDF download has succeeded.
 * Re-posting the same idempotencyKey returns the existing record (200).
 */
export async function POST(request: Request) {
  try {
    if (
      rateLimitExceeded(`generations:create:${clientIp(request)}`, 30, 60_000)
    ) {
      return successResponse(
        { error: "Too many requests. Please slow down." },
        429,
      );
    }

    const owner = await resolveOwner();
    const data = createGenerationSchema.parse(await request.json());
    const { generation, deduplicated } = await createGeneration(owner, data);

    return successResponse(
      { generation },
      deduplicated ? 200 : 201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
