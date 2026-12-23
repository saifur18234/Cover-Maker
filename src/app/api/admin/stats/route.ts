import { requireAdmin } from "@/lib/owner";
import { getAdminStats } from "@/services/adminService";
import { errorResponse, successResponse } from "@/lib/http";

/** GET /api/admin/stats — overall platform statistics (admin only). */
export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminStats();
    return successResponse({ stats });
  } catch (error) {
    return errorResponse(error);
  }
}
