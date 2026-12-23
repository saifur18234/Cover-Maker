import { requireUser, toObjectId } from "@/lib/owner";
import { studentInfoSchema } from "@/lib/validations/student-info";
import {
  getStudentInfo,
  upsertStudentInfo,
} from "@/services/studentInfoService";
import { apiError, errorResponse, successResponse } from "@/lib/http";

/**
 * GET /api/student-info — the signed-in user's saved academic information
 * (or null). Identity always comes from the verified session; there is no
 * way to read another user's record through this endpoint.
 */
export async function GET() {
  try {
    const user = await requireUser();
    const userId = toObjectId(user.id);
    if (!userId) throw apiError(401, "Please sign in to continue.");

    const studentInfo = await getStudentInfo(userId);
    return successResponse({ studentInfo });
  } catch (error) {
    return errorResponse(error);
  }
}

/** PUT /api/student-info — create/update the signed-in user's own record. */
export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const userId = toObjectId(user.id);
    if (!userId) throw apiError(401, "Please sign in to continue.");

    const data = studentInfoSchema.parse(await request.json());
    const studentInfo = await upsertStudentInfo(userId, data);
    return successResponse({ studentInfo });
  } catch (error) {
    return errorResponse(error);
  }
}
