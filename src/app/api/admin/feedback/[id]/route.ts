import { requireAdmin } from "@/lib/owner";
import { updateFeedbackSchema } from "@/lib/validations/feedback";
import { deleteFeedback, updateFeedback } from "@/services/feedbackService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * PATCH /api/admin/feedback/:id — approve/reject and/or set/edit the
 * admin reply. Admin role is re-verified on every call.
 */
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const data = updateFeedbackSchema.parse(await request.json());
    const feedback = await updateFeedback(id, data, admin.id);
    return successResponse({ feedback });
  } catch (error) {
    return errorResponse(error);
  }
}

/** DELETE /api/admin/feedback/:id — permanently deletes a feedback record. */
export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await params;
    await deleteFeedback(id);
    return successResponse({ deleted: true });
  } catch (error) {
    return errorResponse(error);
  }
}
