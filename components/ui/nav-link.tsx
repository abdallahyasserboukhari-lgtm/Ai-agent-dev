import Link from "next/link";
import type { ReactNode } from "react";

type NavLinkProps = {
  children: ReactNode;
  href?: string;
  active?: boolean;
};

const linkClasses =
  "relative pb-1 text-base font-medium transition-colors hover:text-pure-white";

export function NavLink({ children, href, active = false }: NavLinkProps) {
  const indicator = active
    ? "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-crimson-red"
    : "";
  const tone = active ? "text-pure-white" : "text-warm-off-white/70";
  const classes = `${linkClasses} ${tone} ${indicator}`;

  if (href) {
    return (
      <Link href={href} className={classes} aria-current={active ? "page" : undefined}>
        {children}
      </Link>
    );
  }

  return <span className={classes}>{children}</span>;
}
