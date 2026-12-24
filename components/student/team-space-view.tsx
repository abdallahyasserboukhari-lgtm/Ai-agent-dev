import { Users } from "lucide-react";
import { Avatar } from "@/components/student/avatar";
import { StudentButton } from "@/components/student/student-button";
import { StudentEmptyState } from "@/components/student/empty-state";
import { StudentBreadcrumbBar } from "@/components/student/student-page-header";
import { StudentTable, type StudentTableColumn } from "@/components/student/student-table";
import { TeamEventSummary } from "@/components/student/team-event-summary";
import { MemberStatusPill, TeamRolePill } from "@/components/student/team-badge";
import type { TeamMemberRow, TeamSpaceTeam } from "@/lib/student/types";

const memberColumns: StudentTableColumn<TeamMemberRow>[] = [
  {
    key: "member",
    header: "Member",
    cell: (row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.name} size="sm" />
        <span className="font-medium text-pure-white">{row.name}</span>
      </div>
    ),
  },
  {
    key: "role",
    header: "Role",
    cell: (row) => <TeamRolePill role={row.role} />,
  },
  {
    key: "email",
    header: "Email",
    cell: (row) => <span className="text-warm-off-white/85">{row.email}</span>,
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <MemberStatusPill status={row.status} />,
  },
];

type TeamSpaceViewProps = {
  team: TeamSpaceTeam | null;
  members: TeamMemberRow[] | null;
  parentHref?: string;
};

export function TeamSpaceView({
  team,
  members,
  parentHref = "/student/events",
}: TeamSpaceViewProps) {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <StudentBreadcrumbBar
        items={[
          { label: "Event Workspace", href: parentHref },
          { label: team?.name ?? "Team workspace" },
        ]}
      />

      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[2rem] leading-tight font-semibold tracking-tight text-pure-white">
              {team?.name ?? "Team workspace"}
            </h1>
            {team ? (
              <span className="inline-flex h-6 items-center rounded-full bg-pure-white/10 px-3 text-xs font-medium text-warm-off-white/70">
                {team.memberCount} / {team.maxMembers} Members
              </span>
            ) : null}
          </div>
          <p className="text-base text-warm-off-white/65">
            Team workspace for event collaboration.
          </p>
        </div>

        <TeamEventSummary team={team} />

        <section aria-labelledby="team-members-heading" className="flex flex-col gap-4">
          <h2 id="team-members-heading" className="text-xl font-semibold text-pure-white">
            Team Members
          </h2>
          <StudentTable
            label="Team members"
            columns={memberColumns}
            rows={members}
            unavailableTitle="Team members unavailable"
            unavailableDescription="The database is not connected."
            emptyTitle="No team members yet"
            emptyDescription="Members who join this team will appear here."
          />
        </section>
      </div>
    </div>
  );
}

export function TeamSpaceEmptyView() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <StudentBreadcrumbBar
        items={[
          { label: "Event Workspace", href: "/student/event-workspace" },
          { label: "Team workspace" },
        ]}
      />

      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-tight text-pure-white">
            Team workspace
          </h1>
          <p className="text-base text-warm-off-white/65">
            Team workspace for event collaboration.
          </p>
        </div>

        <div className="rounded-xl border border-pure-white/10 bg-panel">
          <StudentEmptyState
            icon={<Users aria-hidden="true" className="size-8 text-warm-off-white/40" />}
            title="No active team yet"
            description="Join or create a team from an event workspace to collaborate."
            action={
              <StudentButton href="/student/event-workspace" className="mt-1">
                Open Event Workspace
              </StudentButton>
            }
            className="py-14"
          />
        </div>
      </div>
    </div>
  );
}
