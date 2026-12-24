import { Calendar } from "lucide-react";
import { EventInfoCard } from "@/components/student/event-info-card";
import { CreateTeamModalForm, JoinTeamForm } from "@/components/student/event-workspace-actions";
import { StudentButton } from "@/components/student/student-button";
import { StudentEmptyState } from "@/components/student/empty-state";
import { StudentBreadcrumbBar } from "@/components/student/student-page-header";
import { StudentTable, type StudentTableColumn } from "@/components/student/student-table";
import type { EventWorkspaceEvent, EventWorkspaceTeamRow } from "@/lib/student/types";

const teamColumns: StudentTableColumn<EventWorkspaceTeamRow>[] = [
  {
    key: "team",
    header: "Team name",
    cell: (row) => (
      <div className="flex flex-col gap-1">
        <span className="font-medium text-pure-white">{row.name}</span>
        <span className="text-[13px] text-warm-off-white/55">
          Looking for {row.lookingFor.join(", ")}
        </span>
      </div>
    ),
  },
  {
    key: "lookingFor",
    header: "Looking for",
    cell: (row) => row.lookingFor.join(", "),
  },
  {
    key: "members",
    header: "Members",
    cell: (row) => `${row.memberCount} / ${row.maxMembers} members`,
  },
];

type EventWorkspaceViewProps = {
  event: EventWorkspaceEvent | null;
  teams: EventWorkspaceTeamRow[] | null;
};

export function EventWorkspaceView({ event, teams }: EventWorkspaceViewProps) {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <StudentBreadcrumbBar
        items={[
          { label: "My Events", href: "/student/events" },
          { label: event?.title ?? "Event workspace" },
        ]}
      />

      <div className="flex flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="text-[2rem] leading-tight font-semibold tracking-tight text-pure-white">
              {event?.title ?? "Event workspace"}
            </h1>
            <p className="text-base text-warm-off-white/65">
              {event ? `Hosted by ${event.clubName}` : "Event details are unavailable."}
            </p>
          </div>
          {event ? <CreateTeamModalForm eventId={event.id} /> : null}
        </div>

        <EventInfoCard event={event} />

        <section aria-labelledby="teams-looking-heading" className="flex flex-col gap-4">
          <h2
            id="teams-looking-heading"
            className="text-xl font-semibold text-pure-white"
          >
            Teams Looking for Members
          </h2>
          <StudentTable
            label="Teams looking for members"
            columns={[
              ...teamColumns,
              ...(event
                ? [
                    {
                      key: "action",
                      header: "Action",
                      align: "right" as const,
                      cell: (row: EventWorkspaceTeamRow) => (
                        <JoinTeamForm eventId={event.id} teamId={row.id} />
                      ),
                    },
                  ]
                : []),
            ]}
            rows={teams}
            unavailableTitle="Teams unavailable"
            unavailableDescription="The database is not connected."
            emptyTitle="No teams looking for members yet"
            emptyDescription="Teams created for this event will appear here."
            minWidthClassName="min-w-[620px]"
          />
        </section>
      </div>
    </div>
  );
}

export function EventWorkspaceEmptyView() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <StudentBreadcrumbBar
        items={[
          { label: "My Events", href: "/student/events" },
          { label: "Event workspace" },
        ]}
      />

      <div className="flex flex-col gap-8">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-tight text-pure-white">
            Event workspace
          </h1>
          <p className="text-base text-warm-off-white/65">
            Open a registered event to view its workspace.
          </p>
        </div>

        <div className="rounded-xl border border-pure-white/10 bg-panel">
          <StudentEmptyState
            icon={<Calendar aria-hidden="true" className="size-8 text-warm-off-white/40" />}
            title="No active event workspace yet"
            description="Register for an event to open its workspace and find teams."
            action={
              <StudentButton href="/student/events" className="mt-1">
                Go to My Events
              </StudentButton>
            }
            className="py-14"
          />
        </div>
      </div>
    </div>
  );
}
