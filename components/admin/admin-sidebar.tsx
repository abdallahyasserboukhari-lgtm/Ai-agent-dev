"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Database, Inbox, Users, type LucideIcon } from "lucide-react";
import { LogoLockup } from "@/components/brand/logo";

const navItems: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", Icon: Database },
  { href: "/admin/students", label: "Student Requests", Icon: Users },
  { href: "/admin/clubs", label: "Club Requests", Icon: Users },
  { href: "/admin/events", label: "Event Requests", Icon: Inbox },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col gap-6 border-b border-pure-white/10 bg-sidebar p-4 md:w-64 md:shrink-0 md:gap-10 md:border-r md:border-b-0 md:p-6 md:min-h-screen">
      <LogoLockup />
      <p className="hidden text-sm font-semibold tracking-wider text-warm-off-white/60 uppercase md:block">
        Admin console
      </p>
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto [scrollbar-width:none] md:flex-col [&::-webkit-scrollbar]:hidden">
        {navItems.map(({ href, label, Icon }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-base transition-colors ${
                active
                  ? "bg-dark-burgundy font-medium text-crimson-red"
                  : "text-warm-off-white/75 hover:text-pure-white"
              }`}
            >
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
