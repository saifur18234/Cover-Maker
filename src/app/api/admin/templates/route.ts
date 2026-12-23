import { requireAdmin } from "@/lib/owner";
import { createTemplateSchema } from "@/lib/validations/template";
import {
  createTemplate,
  listAllTemplates,
} from "@/services/templateService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";

/** GET /api/admin/templates — all templates incl. inactive (admin only). */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const pagination = parsePagination(new URL(request.url).searchParams);

    const { items, total } = await listAllTemplates(pagination);
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}

/** POST /api/admin/templates — create a template record (admin only). */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const data = createTemplateSchema.parse(await request.json());
    const template = await createTemplate(data);
    return successResponse({ template }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
