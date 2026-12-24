import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

const variantClasses = {
  primary: "bg-crimson-red text-pure-white hover:bg-crimson-red/85",
  outline:
    "border border-pure-white/15 bg-surface text-warm-off-white hover:border-pure-white/30 hover:bg-pure-white/5",
} as const;

export type ClubButtonVariant = keyof typeof variantClasses;

const baseClasses =
  "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-medium transition-colors";

type ClubButtonProps = {
  children: ReactNode;
  variant?: ClubButtonVariant;
  href?: string;
  disabled?: boolean;
  title?: string;
  className?: string;
  type?: "button" | "submit" | "reset";
};

export function ClubButton({
  children,
  variant = "primary",
  href,
  disabled = false,
  title,
  className = "",
  type = "button",
}: ClubButtonProps) {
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
      type={type}
      disabled={disabled}
      title={title}
      className={`${classes} disabled:cursor-not-allowed disabled:opacity-45`}
    >
      {children}
    </button>
  );
}

type ClubTextLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function ClubTextLink({ href, children, className = "" }: ClubTextLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-crimson-red transition-colors hover:text-status-upcoming ${className}`}
    >
      {children}
    </Link>
  );
}

export function ClubDetailsAction() {
  return (
    <button
      type="button"
      disabled
      title="Submission details are not available yet"
      className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-crimson-red disabled:cursor-not-allowed disabled:opacity-45"
    >
      View Details <ArrowRight aria-hidden="true" className="size-4" />
    </button>
  );
}
