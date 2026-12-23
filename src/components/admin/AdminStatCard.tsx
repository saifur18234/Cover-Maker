import Link from "next/link";
import type { LucideIcon } from "lucide-react";

type AdminStatCardProps = {
  title: string;
  value: number | string;
  subtext?: string;
  icon: LucideIcon;
  iconClassName?: string;
  href?: string;
};

export default function AdminStatCard({
  title,
  value,
  subtext,
  icon: Icon,
  iconClassName = "text-emerald-700",
  href,
}: AdminStatCardProps) {
  const content = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-gray-500 dark:text-gray-400">{title}</p>
        <Icon size={20} className={iconClassName} />
      </div>
      <h2 className="mt-5 text-3xl font-bold text-gray-900 dark:text-gray-100">{value}</h2>
      {subtext && <p className="mt-2 text-sm text-gray-400">{subtext}</p>}
    </>
  );

  const className =
    "block rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm";

  if (href) {
    return (
      <Link href={href} className={`${className} transition hover:border-emerald-200 hover:shadow`}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
