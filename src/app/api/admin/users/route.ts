import { requireAdmin } from "@/lib/owner";
import { listUsers } from "@/services/adminService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";

/** GET /api/admin/users — list accounts with safe fields only (admin only). */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const searchParams = new URL(request.url).searchParams;
    const pagination = parsePagination(searchParams);

    const { items, total } = await listUsers(
      pagination,
      searchParams.get("search") ?? undefined,
    );
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}
