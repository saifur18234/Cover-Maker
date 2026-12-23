import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  deleteCloudinaryImage,
  getOwnedProfilePicturePublicId,
  isCloudinaryConfigured,
  uploadProfilePicture,
} from "@/lib/cloudinary";
import { validateProfilePictureFile } from "@/lib/profile-picture";

/**
 * Profile-picture API (authenticated users only).
 *
 * - GET    -> { configured } so the Profile UI can explain a missing setup
 *             without exposing any Cloudinary credential to the client.
 * - POST   -> multipart upload (field name "file"); validates type/size,
 *             uploads to Cloudinary server-side, updates the Better Auth
 *             user's image, then best-effort deletes the previous image.
 * - DELETE -> clears the user's image, then best-effort deletes the
 *             previous Cloudinary image.
 *
 * Only the resulting Cloudinary URL is stored on the user record —
 * never Base64 image data.
 */

type SessionUser = {
  id: string;
  image?: string | null;
};

async function requireUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

function unauthorized() {
  return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
}

function notConfigured() {
  return NextResponse.json(
    {
      error:
        "Profile picture upload is not configured yet. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the server.",
    },
    { status: 503 },
  );
}

export async function GET() {
  const user = await requireUser();
  if (!user) return unauthorized();

  return NextResponse.json({ configured: isCloudinaryConfigured() });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return unauthorized();

  if (!isCloudinaryConfigured()) return notConfigured();

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No image file was provided." },
      { status: 400 },
    );
  }

  const validationError = validateProfilePictureFile(file);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const previousImage = user.image ?? null;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadProfilePicture(buffer, user.id);

    try {
      await auth.api.updateUser({
        headers: await headers(),
        body: { image: uploaded.secureUrl },
      });
    } catch (updateError) {
      // The user record still points at the old picture — remove the
      // orphaned upload so no unreferenced asset is left behind.
      await deleteCloudinaryImage(uploaded.publicId).catch(() => undefined);
      throw updateError;
    }

    // Replace succeeded: clean up the previous image when it was one of
    // this user's own Cloudinary uploads. Failure here is non-fatal.
    const previousPublicId = getOwnedProfilePicturePublicId(previousImage, user.id);
    if (previousPublicId) {
      await deleteCloudinaryImage(previousPublicId).catch((error) => {
        console.error("Failed to delete previous profile picture:", error);
      });
    }

    return NextResponse.json({ image: uploaded.secureUrl });
  } catch (error) {
    console.error("Profile picture upload failed:", error);
    return NextResponse.json(
      { error: "Profile picture could not be uploaded. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const user = await requireUser();
  if (!user) return unauthorized();

  try {
    await auth.api.updateUser({
      headers: await headers(),
      body: { image: null },
    });
  } catch (error) {
    console.error("Profile picture removal failed:", error);
    return NextResponse.json(
      { error: "Profile picture could not be removed. Please try again." },
      { status: 500 },
    );
  }

  // User record is cleared first; removing the stored file is best-effort
  // and only applies to this user's own Cloudinary uploads (e.g. a Google
  // avatar is never touched). Removal also works when Cloudinary is not
  // configured — there is simply nothing server-side to delete.
  const previousPublicId = getOwnedProfilePicturePublicId(user.image, user.id);
  if (previousPublicId && isCloudinaryConfigured()) {
    await deleteCloudinaryImage(previousPublicId).catch((error) => {
      console.error("Failed to delete removed profile picture:", error);
    });
  }

  return NextResponse.json({ image: null });
}
