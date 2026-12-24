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
import { getStudentRequests } from "@/lib/admin/requests";
import { formatSubmittedAt } from "@/lib/admin/format";
import { parseStatusFilter, type StudentRequestRow } from "@/lib/admin/types";

export const metadata: Metadata = {
  title: "Student requests",
};

const columns: RequestColumn<StudentRequestRow>[] = [
  { key: "student", header: "Student", cell: (row) => row.studentName },
  { key: "university", header: "University", cell: (row) => row.university },
  { key: "email", header: "University email", cell: (row) => row.universityEmail },
  { key: "skills", header: "Skills", cell: (row) => row.skills.join(", ") },
  { key: "status", header: "Status", cell: (row) => <RequestStatusLabel status={row.status} /> },
  { key: "submitted", header: "Submitted", cell: (row) => formatSubmittedAt(row.submittedAt) },
  { key: "details", header: "Details", cell: (row) => <DetailsLink href={`/admin/students/${row.id}`} /> },
];

type PageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export default async function StudentRequestsPage({ searchParams }: PageProps) {
  const status = parseStatusFilter((await searchParams).status);
  const result = await getStudentRequests(status);

  return (
    <>
      <PageHeader
        title="Student requests"
        description="Review student information, university details, and submitted skills."
      />
      <AdminPanel
        title="All submissions"
        action={<StatusFilterSelect value={status} basePath="/admin/students" />}
      >
        <RequestTable columns={columns} result={result} />
      </AdminPanel>
    </>
  );
}
