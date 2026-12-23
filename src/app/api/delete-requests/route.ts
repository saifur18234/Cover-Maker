import { resolveOwner } from "@/lib/owner";
import { createDeleteRequestSchema } from "@/lib/validations/delete-request";
import {
  createDeleteRequest,
  listOwnDeleteRequests,
} from "@/services/deleteRequestService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";
import { clientIp, rateLimitExceeded } from "@/lib/rate-limit";

/** GET /api/delete-requests — the owner's deletion requests. */
export async function GET(request: Request) {
  try {
    const owner = await resolveOwner();
    const pagination = parsePagination(new URL(request.url).searchParams);

    const { items, total } = await listOwnDeleteRequests(owner, pagination);
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * POST /api/delete-requests — request permanent deletion of an owned
 * cover or generation. The item is hidden immediately; the record is
 * deleted only after an admin approves.
 */
export async function POST(request: Request) {
  try {
    if (
      rateLimitExceeded(`delete-requests:create:${clientIp(request)}`, 20, 60_000)
    ) {
      return successResponse(
        { error: "Too many requests. Please slow down." },
        429,
      );
    }

    const owner = await resolveOwner();
    const data = createDeleteRequestSchema.parse(await request.json());
    const deleteRequest = await createDeleteRequest(owner, data);
    return successResponse({ deleteRequest }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
