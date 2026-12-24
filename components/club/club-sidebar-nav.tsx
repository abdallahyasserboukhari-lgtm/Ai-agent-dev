"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarPlus, FileText, LayoutGrid, type LucideIcon } from "lucide-react";

type ClubNavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
  isActive: (pathname: string) => boolean;
};

const navItems: ClubNavItem[] = [
  {
    href: "/club",
    label: "Overview",
    Icon: LayoutGrid,
    isActive: (pathname) => pathname === "/club",
  },
  {
    href: "/club/submissions",
    label: "My Submissions",
    Icon: FileText,
    isActive: (pathname) => pathname === "/club/submissions",
  },
  {
    href: "/club/submit-event",
    label: "Submit Event",
    Icon: CalendarPlus,
    isActive: (pathname) => pathname === "/club/submit-event",
  },
];

function SidebarNavLinks({ activePathname }: { activePathname: string | null }) {
  return (
    <nav
      aria-label="Club"
      className="flex gap-1 overflow-x-auto [scrollbar-width:none] md:flex-col [&::-webkit-scrollbar]:hidden"
    >
      {navItems.map(({ href, label, Icon, isActive }) => {
        const active = activePathname !== null && isActive(activePathname);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
              active
                ? "bg-dark-burgundy font-medium text-crimson-red"
                : "text-warm-off-white/75 hover:text-pure-white"
            }`}
          >
            {active ? (
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2 rounded-r bg-crimson-red"
              />
            ) : null}
            <Icon aria-hidden="true" className="size-[18px] shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function ClubSidebarNav() {
  const pathname = usePathname() ?? "";

  return <SidebarNavLinks activePathname={pathname} />;
}

export function ClubSidebarNavFallback() {
  return <SidebarNavLinks activePathname={null} />;
}
