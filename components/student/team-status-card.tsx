import { Users } from "lucide-react";
import { StudentButton } from "@/components/student/student-button";
import { StudentEmptyState } from "@/components/student/empty-state";
import type { ReadResult, StudentOverview } from "@/lib/student/types";

type TeamStatusCardProps = {
  result: ReadResult<StudentOverview>;
};

export function TeamStatusCard({ result }: TeamStatusCardProps) {
  if (result.state === "unavailable") {
    return (
      <section aria-labelledby="team-status-heading" className="flex flex-col gap-4">
        <h2 id="team-status-heading" className="text-xl font-semibold text-pure-white">
          Team Status
        </h2>
        <div className="rounded-xl border border-pure-white/10 bg-panel">
          <StudentEmptyState
            icon={<Users aria-hidden="true" className="size-8 text-warm-off-white/40" />}
            title="Team status unavailable"
            description="The database is not connected."
            className="py-14"
          />
        </div>
      </section>
    );
  }

  const activeTeam = result.data.activeTeam;

  if (!activeTeam) {
    return (
      <section aria-labelledby="team-status-heading" className="flex flex-col gap-4">
        <h2 id="team-status-heading" className="text-xl font-semibold text-pure-white">
          Team Status
        </h2>
        <div className="rounded-xl border border-pure-white/10 bg-panel">
          <StudentEmptyState
            icon={<Users aria-hidden="true" className="size-8 text-warm-off-white/40" />}
            title="No active team yet"
            description="Join or create a team from an event workspace to collaborate."
            action={
              <StudentButton href="/student/events" className="mt-1">
                Open Workspace
              </StudentButton>
            }
            className="py-12"
          />
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="team-status-heading" className="flex flex-col gap-4">
      <h2 id="team-status-heading" className="text-xl font-semibold text-pure-white">
        Team Status
      </h2>
      <div className="rounded-xl border border-pure-white/10 bg-panel">
        <StudentEmptyState
          icon={<Users aria-hidden="true" className="size-8 text-status-upcoming" />}
          title={activeTeam.name}
          description={`${activeTeam.eventTitle} · ${activeTeam.memberCount} / ${activeTeam.maxMembers} members`}
          action={
            <StudentButton href={`/student/teams/${activeTeam.id}`} className="mt-1">
              Open Team Space
            </StudentButton>
          }
          className="py-12"
        />
      </div>
    </section>
  );
}
