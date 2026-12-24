import { Suspense } from "react";
import type { Metadata } from "next";
import { ClubDetailsAction } from "@/components/club/club-button";
import { ClubPageHeader, SubmitEventAction } from "@/components/club/club-page-header";
import { ClubTable, type ClubTableColumn } from "@/components/club/club-table";
import { SubmissionFilters } from "@/components/club/submission-filters";
import { SubmissionStatusPill } from "@/components/club/submission-status-pill";
import { getClubSubmissions } from "@/lib/club/data";
import {
  parseSubmissionSearchQuery,
  parseSubmissionStatusFilter,
} from "@/lib/club/submissions";
import type { ClubSubmissionRow } from "@/lib/club/types";

export const metadata: Metadata = {
  title: "My submissions",
};

const columns: ClubTableColumn<ClubSubmissionRow>[] = [
  { key: "event", header: "Event title", cell: (row) => row.eventTitle },
  { key: "submitted", header: "Submitted on", cell: (row) => row.submittedOn },
  {
    key: "category",
    header: "Category",
    cell: (row) => <span className="text-warm-off-white/70">{row.category}</span>,
  },
  { key: "dates", header: "Event dates", cell: (row) => row.eventDates },
  {
    key: "status",
    header: "Status",
    cell: (row) => <SubmissionStatusPill status={row.status} />,
  },
  { key: "details", header: "Details", align: "right", cell: () => <ClubDetailsAction /> },
];

type ClubSubmissionsPageProps = {
  searchParams: Promise<{ status?: string | string[]; q?: string | string[]; submitted?: string | string[] }>;
};

export default function ClubSubmissionsPage({ searchParams }: ClubSubmissionsPageProps) {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <ClubPageHeader
        title="My Submissions"
        description="Review and track event submissions, approvals, and history."
        action={<SubmitEventAction />}
      />
      <Suspense fallback={<SubmissionsContentFallback />}>
        <ClubSubmissionsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ClubSubmissionsContent({ searchParams }: ClubSubmissionsPageProps) {
  const params = await searchParams;
  const status = parseSubmissionStatusFilter(params.status);
  const query = parseSubmissionSearchQuery(params.q);
  const submitted = params.submitted === "1";
  const result = await getClubSubmissions({ status, query });
  const rows = result.state === "ok" ? result.data.rows : null;
  const counts = result.state === "ok" ? result.data.counts : null;

  return (
    <div className="flex flex-col gap-5">
      {submitted ? <p className="rounded-md border border-pure-white/10 bg-near-black px-4 py-3 text-sm text-warm-off-white/80">Event request submitted. It will appear as pending until an administrator reviews it.</p> : null}
      <SubmissionFilters status={status} query={query} counts={counts} />
      <ClubTable
        label="Club event submissions"
        columns={columns}
        rows={rows}
        unavailableTitle="Submissions unavailable"
        unavailableDescription="The database is not connected."
        emptyTitle="No submissions yet"
        emptyDescription={
          query
            ? "No submissions match your search."
            : "Events you submit will appear here."
        }
        minWidthClassName="min-w-[760px]"
      />
    </div>
  );
}

function SubmissionsContentFallback() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="h-10 w-72 max-w-full rounded-lg border border-pure-white/10 bg-surface" />
        <div className="h-9 w-full rounded-md border border-pure-white/10 bg-surface md:w-64" />
      </div>
      <div className="rounded-xl border border-pure-white/10 bg-surface py-16 text-center text-sm text-warm-off-white/55">
        Loading submissions...
      </div>
      <span className="sr-only">Loading submissions</span>
    </div>
  );
}
