export type EventStatus = "upcoming" | "open" | "closed";

const statusConfig: Record<EventStatus, { label: string; dot: string }> = {
  upcoming: { label: "Upcoming", dot: "bg-crimson-red" },
  open: { label: "Open", dot: "bg-status-open" },
  closed: { label: "Closed", dot: "bg-muted-gray" },
};

type StatusLabelProps = {
  status: EventStatus;
};

export function StatusLabel({ status }: StatusLabelProps) {
  const { label, dot } = statusConfig[status];

  return (
    <span className="inline-flex h-9 items-center gap-2.5 rounded-full bg-pure-white/10 px-4 text-sm text-pure-white">
      <span aria-hidden="true" className={`size-2.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
