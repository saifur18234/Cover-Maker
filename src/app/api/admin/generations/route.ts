import { requireAdmin } from "@/lib/owner";
import { listAllGenerations } from "@/services/adminService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";

/** GET /api/admin/generations — all generation records (admin only). */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const searchParams = new URL(request.url).searchParams;
    const pagination = parsePagination(searchParams);

    const { items, total } = await listAllGenerations(pagination, {
      ownerType: searchParams.get("ownerType") ?? undefined,
      templateId: searchParams.get("templateId") ?? undefined,
      search: searchParams.get("search") ?? undefined,
    });
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}
