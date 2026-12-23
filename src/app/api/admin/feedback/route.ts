import { requireAdmin } from "@/lib/owner";
import { feedbackStatusSchema } from "@/lib/validations/feedback";
import { listAdminFeedback } from "@/services/feedbackService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";

/** GET /api/admin/feedback — all feedback with optional status filter. */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const searchParams = new URL(request.url).searchParams;
    const pagination = parsePagination(searchParams);

    const rawStatus = searchParams.get("status");
    const status = rawStatus
      ? feedbackStatusSchema.parse(rawStatus)
      : undefined;

    const { items, total } = await listAdminFeedback(pagination, status);
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}
