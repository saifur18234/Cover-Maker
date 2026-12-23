import { requireAdmin } from "@/lib/owner";
import { reviewDeleteRequestSchema } from "@/lib/validations/delete-request";
import { approveDeleteRequest } from "@/services/deleteRequestService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/admin/delete-requests/:id/approve — permanently deletes the
 * requested cover/generation and records the reviewer. Admin only,
 * re-checked on every call.
 */
export async function POST(request: Request, { params }: RouteContext) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const data = reviewDeleteRequestSchema.parse(body ?? {});
    const deleteRequest = await approveDeleteRequest(admin.id, id, data);
    return successResponse({ deleteRequest });
  } catch (error) {
    return errorResponse(error);
  }
}
