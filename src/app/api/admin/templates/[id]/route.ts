import { requireAdmin } from "@/lib/owner";
import { updateTemplateSchema } from "@/lib/validations/template";
import {
  deactivateTemplate,
  updateTemplate,
} from "@/services/templateService";
import { errorResponse, successResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

/** PATCH /api/admin/templates/:id — update whitelisted fields (admin only). */
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = updateTemplateSchema.parse(await request.json());
    const template = await updateTemplate(id, data);
    return successResponse({ template });
  } catch (error) {
    return errorResponse(error);
  }
}

/** DELETE /api/admin/templates/:id — deactivates (soft delete, admin only). */
export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await params;
    const template = await deactivateTemplate(id);
    return successResponse({ template });
  } catch (error) {
    return errorResponse(error);
  }
}
