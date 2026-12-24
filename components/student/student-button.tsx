import Link from "next/link";
import type { ReactNode } from "react";

const variantClasses = {
  primary: "bg-crimson-red text-pure-white hover:bg-crimson-red/85",
  outline:
    "border border-pure-white/15 bg-panel text-status-upcoming hover:border-pure-white/30 hover:bg-pure-white/5",
} as const;

export type StudentButtonVariant = keyof typeof variantClasses;

const baseClasses =
  "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-medium transition-colors";

type StudentButtonProps = {
  children: ReactNode;
  variant?: StudentButtonVariant;
  href?: string;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function StudentButton({
  children,
  variant = "primary",
  href,
  disabled = false,
  title,
  className = "",
}: StudentButtonProps) {
  const classes = `${baseClasses} ${variantClasses[variant]} ${className}`;

  if (href && !disabled) {
    return (
      <Link href={href} title={title} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      title={title}
      className={`${classes} disabled:cursor-not-allowed disabled:opacity-45`}
    >
      {children}
    </button>
  );
}

type StudentTextLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function StudentTextLink({ href, children, className = "" }: StudentTextLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-crimson-red transition-colors hover:text-status-upcoming ${className}`}
    >
      {children}
    </Link>
  );
}
