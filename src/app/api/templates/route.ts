import { listActiveTemplates } from "@/services/templateService";
import { errorResponse, successResponse } from "@/lib/http";

/**
 * GET /api/templates — active templates. Serves the static
 * classic/elegant/minimal defaults until an admin manages records
 * in the Template collection.
 */
export async function GET() {
  try {
    const templates = await listActiveTemplates();
    return successResponse({ templates });
  } catch (error) {
    return errorResponse(error);
  }
}
