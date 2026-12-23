import { getSessionUser, toObjectId } from "@/lib/owner";
import { createFeedbackSchema } from "@/lib/validations/feedback";
import {
  createFeedback,
  listApprovedFeedback,
} from "@/services/feedbackService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";
import { clientIp, rateLimitExceeded } from "@/lib/rate-limit";

/**
 * GET /api/feedback — approved feedback for the public /feedback page.
 * Pending and rejected submissions are never exposed here.
 */
export async function GET(request: Request) {
  try {
    const pagination = parsePagination(new URL(request.url).searchParams);
    const { items, total } = await listApprovedFeedback(pagination);
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * POST /api/feedback — submit feedback (guests and signed-in users).
 * Signed-in submitters are linked server-side from the verified session;
 * identity fields sent by the client are never trusted. Submissions are
 * approved immediately and appear on the public feedback page.
 */
export async function POST(request: Request) {
  try {
    if (rateLimitExceeded(`feedback:create:${clientIp(request)}`, 5, 600_000)) {
      return successResponse(
        { error: "Too many submissions. Please try again later." },
        429,
      );
    }

    const data = createFeedbackSchema.parse(await request.json());

    const sessionUser = await getSessionUser();
    const userId = sessionUser ? toObjectId(sessionUser.id) : null;

    const feedback = await createFeedback(data, userId);
    return successResponse({ feedback }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
