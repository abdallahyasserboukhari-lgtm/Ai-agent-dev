import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { EventStatusPill } from "@/components/student/event-status-pill";
import { ProfileCard } from "@/components/student/profile-card";
import { StudentPageHeader } from "@/components/student/student-page-header";
import { StudentTable, type StudentTableColumn } from "@/components/student/student-table";
import { StudentTextLink } from "@/components/student/student-button";
import { TeamStatusCard } from "@/components/student/team-status-card";
import { getStudentOverview } from "@/lib/student/data";
import type { RegisteredEventRow } from "@/lib/student/types";

export const metadata: Metadata = {
  title: "Student overview",
};

const columns: StudentTableColumn<RegisteredEventRow>[] = [
  { key: "title", header: "Event title", cell: (row) => row.title },
  { key: "date", header: "Date", cell: (row) => row.dateRange },
  {
    key: "status",
    header: "Status",
    cell: (row) => <EventStatusPill status={row.status} />,
  },
  {
    key: "workspace",
    header: "Workspace",
    cell: (row) => (
      <StudentTextLink href={`/student/events/${row.id}`}>
        Open Workspace <ArrowRight aria-hidden="true" className="size-4" />
      </StudentTextLink>
    ),
  },
];

export default async function StudentOverviewPage() {
  const result = await getStudentOverview();
  const events = result.state === "ok" ? result.data.registeredEvents : null;
  const welcome =
    result.state === "ok" ? `Welcome back, ${result.data.profile.fullName}` : "Welcome back";
  const countLabel =
    events === null
      ? "Upcoming events"
      : `${events.filter((event) => event.status === "upcoming").length} upcoming`;

  return (
    <div className="flex flex-col gap-6 pb-12">
      <StudentPageHeader title="Student Overview" description={welcome} />

      <div className="flex flex-col gap-8">
        <ProfileCard result={result} />

        <section aria-labelledby="registered-events-heading" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="registered-events-heading"
              className="text-xl font-semibold text-pure-white"
            >
              Registered Events
            </h2>
            <p className="text-sm text-warm-off-white/65">{countLabel}</p>
          </div>
          <StudentTable
            label="Registered events"
            columns={columns}
            rows={events}
            unavailableTitle="Registered events unavailable"
            unavailableDescription="The database is not connected."
            emptyTitle="No registered events yet"
            emptyDescription="Events you register for will appear here."
          />
        </section>

        <TeamStatusCard result={result} />
      </div>
    </div>
  );
}
