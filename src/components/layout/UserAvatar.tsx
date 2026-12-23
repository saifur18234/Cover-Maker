type UserAvatarProps = {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  className?: string;
};

/** Profile picture when available, otherwise the user's initial letter. */
export default function UserAvatar({ user, className = "h-9 w-9" }: UserAvatarProps) {
  if (user.image) {
    return (
      // Plain <img>: avatar URLs come from Google/Better Auth and may be
      // on arbitrary remote hosts not configured in next/image.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name ? `${user.name}'s profile picture` : "Profile picture"}
        className={`${className} shrink-0 rounded-full object-cover`}
      />
    );
  }

  const initial = (user.name || user.email || "?").trim().charAt(0).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white`}
    >
      {initial}
    </span>
  );
}
