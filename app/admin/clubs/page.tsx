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
import { getClubRequests } from "@/lib/admin/requests";
import { formatSubmittedAt } from "@/lib/admin/format";
import { parseStatusFilter, type ClubRequestRow } from "@/lib/admin/types";

export const metadata: Metadata = {
  title: "Club requests",
};

const columns: RequestColumn<ClubRequestRow>[] = [
  { key: "club", header: "Club name", cell: (row) => row.clubName },
  { key: "information", header: "Club information", cell: (row) => row.clubInformation },
  { key: "status", header: "Status", cell: (row) => <RequestStatusLabel status={row.status} /> },
  { key: "submitted", header: "Submitted", cell: (row) => formatSubmittedAt(row.submittedAt) },
  { key: "details", header: "Details", cell: (row) => <DetailsLink href={`/admin/clubs/${row.id}`} /> },
];

type PageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export default async function ClubRequestsPage({ searchParams }: PageProps) {
  const status = parseStatusFilter((await searchParams).status);
  const result = await getClubRequests(status);

  return (
    <>
      <PageHeader
        title="Club requests"
        description="Review university clubs before granting access to event submissions."
      />
      <AdminPanel
        title="All submissions"
        action={<StatusFilterSelect value={status} basePath="/admin/clubs" />}
      >
        <RequestTable columns={columns} result={result} />
      </AdminPanel>
    </>
  );
}
