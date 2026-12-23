import { resolveOwner } from "@/lib/owner";
import { archiveCover } from "@/services/coverService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/covers/:id/archive — removes the cover from the active
 * profile by setting isArchived=true. The record is NOT deleted;
 * permanent deletion only happens through an approved deletion request.
 */
export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const owner = await resolveOwner();
    const { id } = await params;
    const cover = await archiveCover(owner, id);
    return successResponse({ cover });
  } catch (error) {
    return errorResponse(error);
  }
}
