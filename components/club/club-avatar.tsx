import { Building2 } from "lucide-react";

type ClubAvatarSize = "sm" | "md" | "lg";

const sizeClasses: Record<ClubAvatarSize, string> = {
  sm: "size-7 text-[0.65rem]",
  md: "size-8 text-xs",
  lg: "size-11 text-sm",
};

const iconSizeClasses: Record<ClubAvatarSize, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

type ClubAvatarProps = {
  name?: string;
  size?: ClubAvatarSize;
  className?: string;
};

export function ClubAvatar({ name, size = "md", className = "" }: ClubAvatarProps) {
  const initials = name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-pure-white/10 bg-dark-burgundy font-semibold text-status-upcoming ${sizeClasses[size]} ${className}`}
    >
      {initials || <Building2 className={iconSizeClasses[size]} />}
    </span>
  );
}
