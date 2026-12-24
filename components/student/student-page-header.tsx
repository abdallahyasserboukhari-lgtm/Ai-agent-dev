import Link from "next/link";
import { Bell } from "lucide-react";
import { RoleBadge } from "@/components/student/role-badge";

export function StudentTopbarActions() {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        disabled
        aria-label="Notifications (not available yet)"
        title="Notifications are not available yet"
        className="inline-flex size-8 items-center justify-center rounded-md border border-pure-white/10 bg-panel text-warm-off-white/65 disabled:cursor-not-allowed disabled:opacity-75"
      >
        <Bell aria-hidden="true" className="size-4" />
      </button>
      <RoleBadge label="STUDENT" />
    </div>
  );
}

type StudentPageHeaderProps = {
  title: string;
  description: string;
};

export function StudentPageHeader({ title, description }: StudentPageHeaderProps) {
  return (
    <div className="flex flex-col">
      <div aria-hidden="true" className="hidden h-[72px] border-b border-pure-white/10 md:block" />
      <div className="flex flex-wrap items-start justify-between gap-4 pt-6 md:pt-8">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-tight text-pure-white">
            {title}
          </h1>
          <p className="text-base text-warm-off-white/65">{description}</p>
        </div>
        <StudentTopbarActions />
      </div>
    </div>
  );
}

export type StudentBreadcrumbItem = {
  label: string;
  href?: string;
};

type StudentBreadcrumbBarProps = {
  items: StudentBreadcrumbItem[];
};

export function StudentBreadcrumbBar({ items }: StudentBreadcrumbBarProps) {
  return (
    <div className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-pure-white/10 py-4">
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
        {items.map((item, index) => (
          <span key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-2">
            {index > 0 ? (
              <span aria-hidden="true" className="text-warm-off-white/35">
                /
              </span>
            ) : null}
            {item.href ? (
              <Link
                href={item.href}
                className="text-warm-off-white/60 transition-colors hover:text-pure-white"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-pure-white">
                {item.label}
              </span>
            )}
          </span>
        ))}
      </nav>
      <StudentTopbarActions />
    </div>
  );
}
