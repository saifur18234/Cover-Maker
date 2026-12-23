import { resolveOwner } from "@/lib/owner";
import { createCoverSchema } from "@/lib/validations/cover";
import { createCover, listCovers, type CoverListStatus } from "@/services/coverService";
import {
  errorResponse,
  paginatedResponse,
  parsePagination,
  successResponse,
} from "@/lib/http";
import { clientIp, rateLimitExceeded } from "@/lib/rate-limit";

/** GET /api/covers — the owner's covers (active by default). */
export async function GET(request: Request) {
  try {
    const owner = await resolveOwner();
    const searchParams = new URL(request.url).searchParams;
    const rawStatus = searchParams.get("status");
    const status: CoverListStatus =
      rawStatus === "archived" || rawStatus === "all" ? rawStatus : "active";
    const pagination = parsePagination(searchParams);

    const { items, total } = await listCovers(owner, status, pagination);
    return successResponse(paginatedResponse(items, total, pagination));
  } catch (error) {
    return errorResponse(error);
  }
}

/** POST /api/covers — save a new cover for the session user or guest. */
export async function POST(request: Request) {
  try {
    if (rateLimitExceeded(`covers:create:${clientIp(request)}`, 60, 60_000)) {
      return successResponse({ error: "Too many requests. Please slow down." }, 429);
    }

    const owner = await resolveOwner();
    const data = createCoverSchema.parse(await request.json());
    const cover = await createCover(owner, data);
    return successResponse({ cover }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
