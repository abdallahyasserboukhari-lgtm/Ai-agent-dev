import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

const variantClasses = {
  primary: "bg-crimson-red text-pure-white hover:bg-crimson-red/85",
  secondary: "bg-warm-off-white text-near-black hover:bg-pure-white",
  outline:
    "border border-pure-white text-pure-white hover:bg-pure-white/10",
} as const;

const sizeClasses = {
  default: "h-12 px-6 text-base",
  md: "h-10 px-4 text-sm",
  sm: "h-9 px-4 text-sm",
} as const;

export type ButtonVariant = keyof typeof variantClasses;
export type ButtonSize = keyof typeof sizeClasses;

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed";

type ButtonBaseProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  disabled?: boolean;
  className?: string;
};

type ButtonProps = ButtonBaseProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof ButtonBaseProps | "type"> & {
    type?: "button" | "submit" | "reset";
  };

export function Button({
  children,
  variant = "primary",
  size = "default",
  href,
  disabled,
  className,
  type = "button",
  ...buttonProps
}: ButtonProps) {
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className ?? ""}`;

  if (href && !disabled) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
