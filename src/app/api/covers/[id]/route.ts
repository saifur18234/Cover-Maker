import { resolveOwner } from "@/lib/owner";
import { updateCoverSchema } from "@/lib/validations/cover";
import { getCover, updateCover } from "@/services/coverService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/** GET /api/covers/:id — one of the owner's covers. */
export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const owner = await resolveOwner();
    const { id } = await params;
    const cover = await getCover(owner, id);
    return successResponse({ cover });
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * PATCH /api/covers/:id — update whitelisted cover fields only.
 * Ownership/archive state cannot be changed through this endpoint.
 */
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const owner = await resolveOwner();
    const { id } = await params;
    const data = updateCoverSchema.parse(await request.json());
    const cover = await updateCover(owner, id, data);
    return successResponse({ cover });
  } catch (error) {
    return errorResponse(error);
  }
}
