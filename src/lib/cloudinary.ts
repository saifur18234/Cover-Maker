/**
 * Server-only Cloudinary helpers for profile pictures.
 * Never import this from client code — it reads CLOUDINARY_API_SECRET.
 */
import { v2 as cloudinary } from "cloudinary";

function cloudinaryConfig() {
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    apiKey: process.env.CLOUDINARY_API_KEY?.trim(),
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim(),
  };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
}

function applyConfig() {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

/**
 * Uploads are stored per-user under covermaker/profile-pictures/<userId>/.
 * The per-user folder lets the server prove ownership before deleting
 * an old image (see getOwnedProfilePicturePublicId).
 */
export function profilePictureFolder(userId: string): string {
  return `covermaker/profile-pictures/${userId}`;
}

export type UploadedProfilePicture = {
  secureUrl: string;
  publicId: string;
};

export function uploadProfilePicture(
  buffer: Buffer,
  userId: string,
): Promise<UploadedProfilePicture> {
  applyConfig();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: profilePictureFolder(userId),
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result) {
          reject(new Error("Cloudinary upload returned no result."));
          return;
        }
        resolve({ secureUrl: result.secure_url, publicId: result.public_id });
      },
    );

    uploadStream.end(buffer);
  });
}

/** Best-effort delete; callers should not fail the request if this throws. */
export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  applyConfig();
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}

/**
 * Extracts the Cloudinary public_id from one of *this user's* previously
 * uploaded profile-picture URLs. Returns null for anything else
 * (Google avatars, other users' images, foreign cloud names, malformed
 * URLs) so replace/remove can never delete an unrelated asset.
 *
 * Expected URL shape:
 * https://res.cloudinary.com/<cloud>/image/upload/v<version>/covermaker/profile-pictures/<userId>/<publicId>.<ext>
 */
export function getOwnedProfilePicturePublicId(
  imageUrl: string | null | undefined,
  userId: string,
): string | null {
  if (!imageUrl) return null;

  const { cloudName } = cloudinaryConfig();
  if (!cloudName) return null;

  let url: URL;
  try {
    url = new URL(imageUrl);
  } catch {
    return null;
  }

  if (url.hostname !== "res.cloudinary.com") return null;

  const segments = url.pathname.split("/").filter(Boolean);
  // [cloudName, "image", "upload", ...rest]
  if (segments[0] !== cloudName || segments[1] !== "image" || segments[2] !== "upload") {
    return null;
  }

  let rest = segments.slice(3);
  // Strip the optional version segment (e.g. "v1234567890").
  if (rest[0] && /^v\d+$/.test(rest[0])) {
    rest = rest.slice(1);
  }

  const publicIdWithExtension = decodeURIComponent(rest.join("/"));
  const prefix = `${profilePictureFolder(userId)}/`;
  if (!publicIdWithExtension.startsWith(prefix)) return null;

  const publicId = publicIdWithExtension.replace(/\.[^/.]+$/, "");
  return publicId.length > prefix.length ? publicId : null;
}
