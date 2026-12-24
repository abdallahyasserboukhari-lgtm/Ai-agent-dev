import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { EventFilters } from "@/components/student/event-filters";
import { EventStatusPill } from "@/components/student/event-status-pill";
import { StudentPageHeader } from "@/components/student/student-page-header";
import { StudentTable, type StudentTableColumn } from "@/components/student/student-table";
import { StudentTextLink } from "@/components/student/student-button";
import { getStudentEvents } from "@/lib/student/data";
import { formatEventFormat } from "@/lib/student/format";
import {
  parseEventSearchQuery,
  parseEventStatusFilter,
  type RegisteredEventRow,
} from "@/lib/student/types";

export const metadata: Metadata = {
  title: "My Events",
};

const columns: StudentTableColumn<RegisteredEventRow>[] = [
  { key: "event", header: "Event", cell: (row) => row.title },
  {
    key: "organizer",
    header: "Organizer",
    cell: (row) => <span className="text-warm-off-white/70">{row.organizer}</span>,
  },
  { key: "date", header: "Date", cell: (row) => row.dateRange },
  { key: "format", header: "Format", cell: (row) => formatEventFormat(row.format) },
  {
    key: "status",
    header: "Status",
    cell: (row) => <EventStatusPill status={row.status} />,
  },
  {
    key: "action",
    header: "Action",
    cell: (row) => (
      <StudentTextLink href={`/student/events/${row.id}`}>
        {row.status === "completed" ? "View Details" : "Open Workspace"}
        <ArrowRight aria-hidden="true" className="size-4" />
      </StudentTextLink>
    ),
  },
];

type StudentEventsPageProps = {
  searchParams: Promise<{ status?: string | string[]; q?: string | string[] }>;
};

export default function StudentEventsPage({ searchParams }: StudentEventsPageProps) {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <StudentPageHeader
        title="My Events"
        description="Registered hackathons and participation status."
      />
      <Suspense fallback={<EventsContentFallback />}>
        <StudentEventsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function StudentEventsContent({ searchParams }: StudentEventsPageProps) {
  const params = await searchParams;
  const status = parseEventStatusFilter(params.status);
  const query = parseEventSearchQuery(params.q);
  const result = await getStudentEvents({ status, query });
  const rows = result.state === "ok" ? result.data : null;

  return (
    <div className="flex flex-col gap-5">
      <EventFilters status={status} query={query} />
      <StudentTable
        label="Registered events"
        columns={columns}
        rows={rows}
        unavailableTitle="Events unavailable"
        unavailableDescription="The database is not connected."
        emptyTitle="No registered events yet"
        emptyDescription={
          query ? "No events match your search." : "Events you register for will appear here."
        }
      />
    </div>
  );
}

function EventsContentFallback() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="h-10 w-72 max-w-full rounded-lg border border-pure-white/10 bg-panel" />
        <div className="h-9 w-full rounded-md border border-pure-white/10 bg-panel md:w-64" />
      </div>
      <div className="rounded-xl border border-pure-white/10 bg-panel py-16 text-center text-sm text-warm-off-white/55">
        Loading events...
      </div>
      <span className="sr-only">Loading events</span>
    </div>
  );
}
