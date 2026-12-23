import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/http";
import connectToDatabase from "@/lib/mongodb";

export const GUEST_COOKIE = "cm_guest_id";

const GUEST_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  role?: string | null;
};

/**
 * The verified owner of a request. Identity always comes from the
 * server-verified Better Auth session, or from the server-issued guest
 * cookie — never from client-supplied user/anonymous IDs.
 */
export type Owner =
  | { ownerType: "user"; userId: mongoose.Types.ObjectId; sessionUser: SessionUser }
  | { ownerType: "guest"; anonymousId: string };

/** Mongo filter matching documents owned by this owner. */
export function ownerFilter(owner: Owner) {
  return owner.ownerType === "user"
    ? { ownerType: "user" as const, userId: owner.userId }
    : { ownerType: "guest" as const, anonymousId: owner.anonymousId };
}

export function toObjectId(id: string): mongoose.Types.ObjectId | null {
  return mongoose.Types.ObjectId.isValid(id) && /^[0-9a-fA-F]{24}$/.test(id)
    ? new mongoose.Types.ObjectId(id)
    : null;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return (session?.user as SessionUser | undefined) ?? null;
}

/**
 * Returns the existing guest cookie value if it is a well-formed UUID,
 * otherwise null. A malformed/forged value is never trusted as-is.
 */
export async function getGuestId(): Promise<string | null> {
  const value = (await cookies()).get(GUEST_COOKIE)?.value;
  return value && UUID_PATTERN.test(value) ? value : null;
}

/**
 * Returns the guest identifier, generating and storing a new secure
 * HttpOnly cookie when the request has no valid one yet.
 */
export async function getOrCreateGuestId(): Promise<string> {
  const existing = await getGuestId();
  if (existing) return existing;

  const anonymousId = randomUUID();
  (await cookies()).set(GUEST_COOKIE, anonymousId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: GUEST_COOKIE_MAX_AGE,
  });
  return anonymousId;
}

/** Resolves the owner: signed-in user if a session exists, else guest. */
export async function resolveOwner(): Promise<Owner> {
  const user = await getSessionUser();

  if (user) {
    const userId = toObjectId(user.id);
    if (userId) return { ownerType: "user", userId, sessionUser: user };
    // Better Auth ids in this project are ObjectIds; anything else is
    // treated as unauthenticated rather than trusted blindly.
  }

  return { ownerType: "guest", anonymousId: await getOrCreateGuestId() };
}

/**
 * Requires a signed-in session (for endpoints where guest ownership is
 * not acceptable). Throws ApiError(401) otherwise.
 */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw apiError(401, "Please sign in to continue.");
  return user;
}

/**
 * Requires role="admin". The role is read from the server-verified
 * session, falling back to the stored user record. Throws otherwise.
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();

  // The stored user record is the source of truth for the role; the
  // session snapshot is only a fallback if the lookup is unavailable.
  let role: string | null = null;
  try {
    await connectToDatabase();
    const db = mongoose.connection.db;
    const record = db
      ? await db.collection("user").findOne(
          { _id: toObjectId(user.id) ?? (user.id as never) },
          { projection: { role: 1 } },
        )
      : null;
    role = (record?.role as string | undefined) ?? null;
  } catch {
    role = user.role ?? null;
  }

  if (role !== "admin") {
    throw apiError(403, "Admin access is required.");
  }

  return user;
}
