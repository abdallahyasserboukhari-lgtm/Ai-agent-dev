"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, SquareTerminal, Ticket, Users, type LucideIcon } from "lucide-react";

type StudentNavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
  isActive: (pathname: string) => boolean;
};

const navItems: StudentNavItem[] = [
  {
    href: "/student",
    label: "Overview",
    Icon: LayoutGrid,
    isActive: (pathname) => pathname === "/student",
  },
  {
    href: "/student/events",
    label: "My Events",
    Icon: Ticket,
    isActive: (pathname) => pathname === "/student/events",
  },
  {
    href: "/student/event-workspace",
    label: "Event Workspace",
    Icon: SquareTerminal,
    isActive: (pathname) =>
      pathname === "/student/event-workspace" || pathname.startsWith("/student/events/"),
  },
  {
    href: "/student/team-space",
    label: "Team Space",
    Icon: Users,
    isActive: (pathname) =>
      pathname === "/student/team-space" || pathname.startsWith("/student/teams/"),
  },
];

function SidebarNavLinks({ activePathname }: { activePathname: string | null }) {
  return (
    <nav
      aria-label="Student"
      className="flex gap-1 overflow-x-auto [scrollbar-width:none] md:flex-col [&::-webkit-scrollbar]:hidden"
    >
      {navItems.map(({ href, label, Icon, isActive }) => {
        const active = activePathname !== null && isActive(activePathname);

        return (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
              active
                ? "bg-dark-burgundy font-medium text-crimson-red"
                : "text-warm-off-white/75 hover:text-pure-white"
            }`}
          >
            <Icon aria-hidden="true" className="size-[18px] shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function StudentSidebarNav() {
  const pathname = usePathname() ?? "";

  return <SidebarNavLinks activePathname={pathname} />;
}

export function StudentSidebarNavFallback() {
  return <SidebarNavLinks activePathname={null} />;
}
