import { Avatar } from "@/components/student/avatar";
import { RoleBadge } from "@/components/student/role-badge";
import type { ReadResult, StudentOverview } from "@/lib/student/types";

type ProfileCardProps = {
  result: ReadResult<StudentOverview>;
};

export function ProfileCard({ result }: ProfileCardProps) {
  const isOk = result.state === "ok";
  const profile = isOk ? result.data.profile : null;
  const name = profile?.fullName ?? "Student";
  const meta = profile
    ? `${profile.email} · ${profile.university}`
    : "Profile unavailable";
  const registeredCount = isOk ? String(result.data.registeredEvents.length) : "—";
  const activeTeam = isOk ? (result.data.activeTeam?.name ?? "None") : "—";

  return (
    <section
      aria-label="Student profile"
      className="flex flex-col gap-5 rounded-xl border border-pure-white/10 bg-panel p-5 md:flex-row md:items-center md:justify-between md:p-6"
    >
      <div className="flex min-w-0 items-center gap-4">
        <Avatar name={profile?.fullName} size="lg" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="truncate text-lg font-semibold text-pure-white">{name}</p>
          <div className="flex flex-wrap items-center gap-2 text-sm text-warm-off-white/65">
            <span className="break-words">{meta}</span>
            <RoleBadge label="Student" variant="chip" />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-1 text-sm md:items-end">
        <p className="text-warm-off-white/65">
          Registered Events:{" "}
          <span className="font-semibold text-pure-white">{registeredCount}</span>
        </p>
        <p className="text-warm-off-white/65">
          Active Team: <span className="font-semibold text-pure-white">{activeTeam}</span>
        </p>
      </div>
    </section>
  );
}
