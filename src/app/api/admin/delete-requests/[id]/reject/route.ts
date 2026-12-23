import { requireAdmin } from "@/lib/owner";
import { reviewDeleteRequestSchema } from "@/lib/validations/delete-request";
import { rejectDeleteRequest } from "@/services/deleteRequestService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/admin/delete-requests/:id/reject — rejects a pending request.
 * Nothing was deleted, so the item returns to the owner's profile.
 */
export async function POST(request: Request, { params }: RouteContext) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const data = reviewDeleteRequestSchema.parse(body ?? {});
    const deleteRequest = await rejectDeleteRequest(admin.id, id, data);
    return successResponse({ deleteRequest });
  } catch (error) {
    return errorResponse(error);
  }
}
