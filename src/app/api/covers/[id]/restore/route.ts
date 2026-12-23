import { resolveOwner } from "@/lib/owner";
import { restoreCover } from "@/services/coverService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/** POST /api/covers/:id/restore — returns an archived cover to active. */
export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const owner = await resolveOwner();
    const { id } = await params;
    const cover = await restoreCover(owner, id);
    return successResponse({ cover });
  } catch (error) {
    return errorResponse(error);
  }
}
