import { ClubAvatar } from "@/components/club/club-avatar";
import type { ClubOverview, ReadResult } from "@/lib/club/types";

type ClubIdentityStripProps = {
  result: ReadResult<ClubOverview>;
};

export function ClubIdentityStrip({ result }: ClubIdentityStripProps) {
  const isOk = result.state === "ok";
  const profile = isOk ? result.data.profile : null;
  const counts = isOk ? result.data.counts : null;

  const name = profile?.name ?? "Club";
  const meta = profile ? `${profile.university} • ${profile.email}` : "Club profile unavailable";
  const total = counts ? String(counts.total) : "—";
  const approved = counts ? String(counts.approved) : "—";
  const pending = counts ? String(counts.pending) : "—";

  return (
    <section
      aria-label="Club identity"
      className="flex flex-col gap-5 rounded-xl border border-pure-white/10 bg-surface p-5 md:flex-row md:items-center md:justify-between md:p-6"
    >
      <div className="flex min-w-0 items-center gap-4">
        <ClubAvatar name={profile?.name} size="lg" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-lg font-semibold text-pure-white">{name}</p>
            {profile?.verified ? (
              <span className="inline-flex h-6 items-center rounded-full border border-crimson-red/25 bg-dark-burgundy px-2.5 text-xs font-medium text-status-upcoming">
                Verified Club
              </span>
            ) : null}
          </div>
          <p className="break-words text-sm text-warm-off-white/65">{meta}</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-1 text-sm md:items-end">
        <p className="text-warm-off-white/65">
          Total Submitted: <span className="font-semibold text-pure-white">{total}</span>
        </p>
        <p className="text-warm-off-white/65">
          Approved: <span className="font-semibold text-pure-white">{approved}</span>
        </p>
        <p className="text-warm-off-white/65">
          Pending Review: <span className="font-semibold text-pure-white">{pending}</span>
        </p>
      </div>
    </section>
  );
}
