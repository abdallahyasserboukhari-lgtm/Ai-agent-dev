import { UserRound } from "lucide-react";

type AvatarSize = "sm" | "md" | "lg";

const sizeClasses: Record<AvatarSize, string> = {
  sm: "size-7 text-[0.65rem]",
  md: "size-8 text-xs",
  lg: "size-11 text-sm",
};

const iconSizeClasses: Record<AvatarSize, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

function getInitials(name?: string): string | null {
  if (!name) return null;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return null;
  const first = parts[0]?.[0] ?? "";
  const second = parts.length > 1 ? (parts[1]?.[0] ?? "") : "";
  return `${first}${second}`.toUpperCase() || null;
}

type AvatarProps = {
  name?: string;
  size?: AvatarSize;
  className?: string;
};

export function Avatar({ name, size = "md", className = "" }: AvatarProps) {
  const initials = getInitials(name);

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-pure-white/10 bg-dark-burgundy font-semibold text-warm-off-white ${sizeClasses[size]} ${className}`}
    >
      {initials ?? <UserRound className={iconSizeClasses[size]} />}
    </span>
  );
}
