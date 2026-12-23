/**
 * Shared profile-picture constraints. Safe to import from both client
 * and server code (no secrets, no server-only dependencies).
 */

export const PROFILE_PICTURE_MAX_BYTES = 2 * 1024 * 1024; // 2MB

export const PROFILE_PICTURE_ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const PROFILE_PICTURE_ACCEPT_ATTRIBUTE =
  "image/jpeg,image/png,image/webp";

/** Returns a user-facing error message, or null when the file is valid. */
export function validateProfilePictureFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!PROFILE_PICTURE_ACCEPTED_TYPES.includes(file.type as (typeof PROFILE_PICTURE_ACCEPTED_TYPES)[number])) {
    return "Only JPEG, PNG, and WebP images are allowed.";
  }
  if (file.size > PROFILE_PICTURE_MAX_BYTES) {
    return "Profile picture must be less than 2MB.";
  }
  if (file.size === 0) {
    return "The selected file is empty.";
  }
  return null;
}
