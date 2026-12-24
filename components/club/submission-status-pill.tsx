import type { SubmissionStatus } from "@/lib/club/types";

const statusConfig: Record<SubmissionStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "border-status-ongoing/40 bg-status-ongoing/10 text-status-ongoing",
  },
  approved: {
    label: "Approved",
    className: "border-crimson-red/30 bg-dark-burgundy text-status-upcoming",
  },
  rejected: {
    label: "Rejected",
    className: "border-crimson-red/45 bg-crimson-red/15 text-crimson-red",
  },
};

export function SubmissionStatusPill({ status }: { status: SubmissionStatus }) {
  const { label, className } = statusConfig[status];

  return (
    <span
      className={`inline-flex h-6 items-center rounded-full border px-3 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}
