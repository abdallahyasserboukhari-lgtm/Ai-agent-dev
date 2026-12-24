import type { RequestStatus } from "@/lib/admin/types";

const statusConfig: Record<RequestStatus, { label: string; dot: string }> = {
  pending: { label: "Pending", dot: "bg-cobalt-accent" },
  approved: { label: "Approved", dot: "bg-status-open" },
  rejected: { label: "Rejected", dot: "bg-crimson-red" },
};

type RequestStatusLabelProps = {
  status: RequestStatus;
};

export function RequestStatusLabel({ status }: RequestStatusLabelProps) {
  const { label, dot } = statusConfig[status];

  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-full bg-pure-white/10 px-3 text-sm">
      <span aria-hidden="true" className={`size-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
