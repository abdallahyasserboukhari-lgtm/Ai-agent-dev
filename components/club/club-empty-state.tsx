import type { ReactNode } from "react";

type ClubEmptyStateProps = {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function ClubEmptyState({
  title,
  description,
  icon,
  action,
  className = "",
}: ClubEmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-6 py-12 text-center ${className}`}
    >
      {icon}
      <div className="flex flex-col gap-1.5">
        <p className="text-lg font-medium text-pure-white">{title}</p>
        <p className="text-sm text-warm-off-white/60">{description}</p>
      </div>
      {action}
    </div>
  );
}
