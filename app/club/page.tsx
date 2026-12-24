import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ClubDetailsAction, ClubTextLink } from "@/components/club/club-button";
import { ClubIdentityStrip } from "@/components/club/club-identity-strip";
import { ClubPageHeader, SubmitEventAction } from "@/components/club/club-page-header";
import { ClubTable, type ClubTableColumn } from "@/components/club/club-table";
import { SubmissionStatusPill } from "@/components/club/submission-status-pill";
import { SubmissionSummaryCards } from "@/components/club/submission-summary-cards";
import { getClubOverview } from "@/lib/club/data";
import type { ClubSubmissionRow } from "@/lib/club/types";

export const metadata: Metadata = {
  title: "Club overview",
};

const columns: ClubTableColumn<ClubSubmissionRow>[] = [
  { key: "title", header: "Event title", cell: (row) => row.eventTitle },
  { key: "submitted", header: "Submitted on", cell: (row) => row.submittedOn },
  {
    key: "category",
    header: "Category",
    cell: (row) => <span className="text-warm-off-white/70">{row.category}</span>,
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <SubmissionStatusPill status={row.status} />,
  },
  { key: "details", header: "Details", align: "right", cell: () => <ClubDetailsAction /> },
];

export default async function ClubOverviewPage() {
  const result = await getClubOverview();
  const recent = result.state === "ok" ? result.data.recentSubmissions : null;
  const welcome =
    result.state === "ok" ? `Welcome back, ${result.data.profile.name}` : "Welcome back";

  return (
    <div className="flex flex-col gap-6 pb-12">
      <ClubPageHeader title="Club Overview" description={welcome} action={<SubmitEventAction />} />

      <div className="flex flex-col gap-8">
        <ClubIdentityStrip result={result} />
        <SubmissionSummaryCards result={result} />

        <section aria-labelledby="recent-submissions-heading" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="recent-submissions-heading"
              className="text-xl font-semibold text-pure-white"
            >
              Recent Submissions
            </h2>
            <p className="text-sm text-warm-off-white/65">
              Tracking recently submitted hackathons and status.
            </p>
          </div>
          <ClubTable
            label="Recent submissions"
            columns={columns}
            rows={recent}
            unavailableTitle="Recent submissions unavailable"
            unavailableDescription="The database is not connected."
            emptyTitle="No submissions yet"
            emptyDescription="Events you submit will appear here."
            minWidthClassName="min-w-[620px]"
          />
          <div>
            <ClubTextLink href="/club/submissions">
              View all submissions <ArrowRight aria-hidden="true" className="size-4" />
            </ClubTextLink>
          </div>
        </section>
      </div>
    </div>
  );
}
