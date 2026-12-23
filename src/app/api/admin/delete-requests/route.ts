import { requireAdmin } from "@/lib/owner";
import { listDeleteRequestsForAdmin } from "@/services/deleteRequestService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";

/** GET /api/admin/delete-requests — review queue, filterable by status. */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const searchParams = new URL(request.url).searchParams;
    const pagination = parsePagination(searchParams);

    const { items, total } = await listDeleteRequestsForAdmin(
      pagination,
      searchParams.get("status") ?? undefined,
    );
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}
