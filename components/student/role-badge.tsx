type RoleBadgeVariant = "badge" | "chip";

type RoleBadgeProps = {
  label: string;
  variant?: RoleBadgeVariant;
  className?: string;
};

const variantClasses: Record<RoleBadgeVariant, string> = {
  badge: "h-7 rounded-md px-2.5 uppercase tracking-wide",
  chip: "h-6 rounded-full px-2.5",
};

export function RoleBadge({ label, variant = "badge", className = "" }: RoleBadgeProps) {
  return (
    <span
      className={`inline-flex items-center border border-crimson-red/25 bg-dark-burgundy text-xs font-semibold text-status-upcoming ${variantClasses[variant]} ${className}`}
    >
      {label}
    </span>
  );
}
