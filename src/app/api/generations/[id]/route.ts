import { resolveOwner } from "@/lib/owner";
import { getGeneration } from "@/services/generationService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/** GET /api/generations/:id — one of the owner's generation records. */
export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const owner = await resolveOwner();
    const { id } = await params;
    const generation = await getGeneration(owner, id);
    return successResponse({ generation });
  } catch (error) {
    return errorResponse(error);
  }
}
