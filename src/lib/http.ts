import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** Error carrying an HTTP status; services throw this, routes catch it. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function apiError(status: number, message: string): ApiError {
  return new ApiError(status, message);
}

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Converts any thrown error into a safe JSON response. Internal error
 * details are logged server-side only and never sent to the client.
 */
export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const name = (error as { name?: string } | null)?.name;

  if (name === "ValidationError") {
    return NextResponse.json(
      { error: "Validation failed. Check the submitted values and try again." },
      { status: 400 },
    );
  }

  if (name === "CastError") {
    return NextResponse.json({ error: "Invalid identifier." }, { status: 400 });
  }

  // MongoDB duplicate-key (e.g. duplicate pending delete request).
  const code = (error as { code?: number } | null)?.code;
  if (code === 11000) {
    return NextResponse.json(
      { error: "A conflicting record already exists." },
      { status: 409 },
    );
  }

  console.error("API error:", error);
  return NextResponse.json(
    { error: "Internal server error." },
    { status: 500 },
  );
}

export interface Pagination {
  page: number;
  limit: number;
  skip: number;
}

/** Parses ?page=&limit= with safe clamping (limit capped at 100). */
export function parsePagination(searchParams: URLSearchParams): Pagination {
  const rawPage = Number.parseInt(searchParams.get("page") ?? "", 10);
  const rawLimit = Number.parseInt(searchParams.get("limit") ?? "", 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0
    ? Math.min(rawLimit, 100)
    : 20;

  return { page, limit, skip: (page - 1) * limit };
}

export function paginatedResponse<T>(
  items: T[],
  total: number,
  { page, limit }: Pagination,
) {
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
