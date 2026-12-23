import { resolveOwner } from "@/lib/owner";
import { getDashboardStats } from "@/services/dashboardService";
import { errorResponse, successResponse } from "@/lib/http";

/**
 * GET /api/dashboard/stats — real counts and recent items for the
 * session user, or for the guest identifier from the HttpOnly cookie.
 */
export async function GET() {
  try {
    const owner = await resolveOwner();
    const stats = await getDashboardStats(owner);
    return successResponse({ stats });
  } catch (error) {
    return errorResponse(error);
  }
}
