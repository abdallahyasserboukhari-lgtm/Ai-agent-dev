import type { EventParticipationStatus } from "@/lib/student/types";

const statusConfig: Record<EventParticipationStatus, { label: string; className: string }> = {
  upcoming: { label: "Upcoming", className: "bg-dark-burgundy text-status-upcoming" },
  ongoing: { label: "Ongoing", className: "bg-status-ongoing/15 text-status-ongoing" },
  completed: { label: "Completed", className: "bg-pure-white/10 text-warm-off-white/70" },
};

type EventStatusPillProps = {
  status: EventParticipationStatus;
};

export function EventStatusPill({ status }: EventStatusPillProps) {
  const { label, className } = statusConfig[status];

  return (
    <span
      className={`inline-flex h-6 items-center rounded-full px-3 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}
