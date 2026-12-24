import type { ClubOverview, ReadResult } from "@/lib/club/types";

type SubmissionSummaryCardsProps = {
  result: ReadResult<ClubOverview>;
};

export function SubmissionSummaryCards({ result }: SubmissionSummaryCardsProps) {
  const counts = result.state === "ok" ? result.data.counts : null;

  const cards = [
    { label: "Approved Events", value: counts ? String(counts.approved) : "—" },
    { label: "Pending Review", value: counts ? String(counts.pending) : "—" },
    { label: "Rejected Events", value: counts ? String(counts.rejected) : "—" },
  ];

  return (
    <section aria-label="Submission overview" className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex flex-col gap-2 rounded-xl border border-pure-white/10 bg-surface p-6"
        >
          <p className="text-3xl leading-none font-semibold tracking-tight text-pure-white">
            {card.value}
          </p>
          <p className="text-sm text-warm-off-white/65">{card.label}</p>
        </div>
      ))}
    </section>
  );
}
