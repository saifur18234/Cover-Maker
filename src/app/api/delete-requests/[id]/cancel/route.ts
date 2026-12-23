import { resolveOwner } from "@/lib/owner";
import { cancelDeleteRequest } from "@/services/deleteRequestService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/** POST /api/delete-requests/:id/cancel — cancel a pending request. */
export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const owner = await resolveOwner();
    const { id } = await params;
    const deleteRequest = await cancelDeleteRequest(owner, id);
    return successResponse({ deleteRequest });
  } catch (error) {
    return errorResponse(error);
  }
}
