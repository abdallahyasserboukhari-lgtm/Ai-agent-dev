import type { Metadata } from "next";
import Link from "next/link";
import { Inbox, Users, type LucideIcon } from "lucide-react";
import { AdminPanel } from "@/components/admin/admin-panel";
import { PageHeader } from "@/components/admin/page-header";
import {
  DetailsLink,
  RequestTable,
  type RequestColumn,
} from "@/components/admin/request-table";
import { RequestStatusLabel } from "@/components/admin/request-status";
import { getRecentRequests } from "@/lib/admin/requests";
import { formatSubmittedAt } from "@/lib/admin/format";
import type { RecentRequestRow } from "@/lib/admin/types";

export const metadata: Metadata = {
  title: "Admin overview",
};

const sections: { href: string; title: string; description: string; Icon: LucideIcon }[] = [
  {
    href: "/admin/students",
    title: "Student requests",
    description: "Review student registrations",
    Icon: Users,
  },
  {
    href: "/admin/clubs",
    title: "Club requests",
    description: "Review club registrations",
    Icon: Users,
  },
  {
    href: "/admin/events",
    title: "Event requests",
    description: "Review event submissions",
    Icon: Inbox,
  },
];

const columns: RequestColumn<RecentRequestRow>[] = [
  { key: "request", header: "Request", cell: (row) => row.request },
  { key: "category", header: "Category", cell: (row) => row.category },
  { key: "status", header: "Status", cell: (row) => <RequestStatusLabel status={row.status} /> },
  { key: "submitted", header: "Submitted", cell: (row) => formatSubmittedAt(row.submittedAt) },
  {
    key: "details",
    header: "Details",
    cell: (row) => {
      const base = row.category === "Student" ? "/admin/students" : row.category === "Club" ? "/admin/clubs" : "/admin/events";
      return <DetailsLink href={`${base}/${row.id}`} />;
    },
  },
];

export default async function AdminOverviewPage() {
  const result = await getRecentRequests();

  return (
    <>
      <PageHeader title="Overview" description="Registration and event review" />

      <div className="grid gap-4 md:grid-cols-3">
        {sections.map(({ href, title, description, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex flex-col gap-3 rounded-xl border border-pure-white/10 bg-panel p-6 transition-colors hover:border-pure-white/25"
          >
            <span className="flex items-center gap-3">
              <Icon aria-hidden="true" className="size-5 text-crimson-red" />
              <span className="text-lg font-medium">{title}</span>
            </span>
            <span className="text-base text-warm-off-white/70">{description}</span>
          </Link>
        ))}
      </div>

      <AdminPanel title="Recent requests" description="Student, club, and event submissions">
        <RequestTable columns={columns} result={result} />
      </AdminPanel>
    </>
  );
}
