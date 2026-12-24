import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin/admin-panel";
import { PageHeader } from "@/components/admin/page-header";
import {
  DetailsLink,
  RequestTable,
  type RequestColumn,
} from "@/components/admin/request-table";
import { RequestStatusLabel } from "@/components/admin/request-status";
import { StatusFilterSelect } from "@/components/admin/status-filter";
import { getEventRequests } from "@/lib/admin/requests";
import { formatSubmittedAt } from "@/lib/admin/format";
import { parseStatusFilter, type EventRequestRow } from "@/lib/admin/types";

export const metadata: Metadata = {
  title: "Event requests",
};

const columns: RequestColumn<EventRequestRow>[] = [
  { key: "event", header: "Event title", cell: (row) => row.eventTitle },
  { key: "club", header: "Submitting club", cell: (row) => row.submittingClub },
  { key: "status", header: "Status", cell: (row) => <RequestStatusLabel status={row.status} /> },
  { key: "submitted", header: "Submitted", cell: (row) => formatSubmittedAt(row.submittedAt) },
  { key: "details", header: "Details", cell: (row) => <DetailsLink href={`/admin/events/${row.id}`} /> },
];

type PageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export default async function EventRequestsPage({ searchParams }: PageProps) {
  const status = parseStatusFilter((await searchParams).status);
  const result = await getEventRequests(status);

  return (
    <>
      <PageHeader
        title="Event requests"
        description="Review club submissions before making events available to students."
      />
      <AdminPanel
        title="All submissions"
        action={<StatusFilterSelect value={status} basePath="/admin/events" />}
      >
        <RequestTable columns={columns} result={result} />
      </AdminPanel>
    </>
  );
}
