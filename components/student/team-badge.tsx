import type { TeamMemberRole, TeamMemberStatus } from "@/lib/student/types";

type TeamRolePillProps = {
  role: TeamMemberRole;
};

export function TeamRolePill({ role }: TeamRolePillProps) {
  const isLead = role === "lead";

  return (
    <span
      className={`inline-flex h-6 items-center rounded-full px-3 text-xs font-medium ${
        isLead
          ? "bg-dark-burgundy text-status-upcoming"
          : "bg-pure-white/10 text-warm-off-white/70"
      }`}
    >
      {isLead ? "Team Lead" : "Member"}
    </span>
  );
}

const memberStatusLabels: Record<TeamMemberStatus, string> = {
  joined: "Joined",
};

type MemberStatusPillProps = {
  status: TeamMemberStatus;
};

export function MemberStatusPill({ status }: MemberStatusPillProps) {
  return (
    <span className="inline-flex h-6 items-center rounded-full bg-pure-white/10 px-3 text-xs font-medium text-warm-off-white/70">
      {memberStatusLabels[status]}
    </span>
  );
}
