import type {
  ClubSubmissionRow,
  ClubSubmissionsFilter,
  SubmissionCounts,
  SubmissionStatusFilter,
} from "@/lib/club/types";

export function parseSubmissionStatusFilter(
  value: string | string[] | undefined,
): SubmissionStatusFilter {
  return typeof value === "string" &&
    (["all", "pending", "approved", "rejected"] as readonly string[]).includes(value)
    ? (value as SubmissionStatusFilter)
    : "all";
}

export function parseSubmissionSearchQuery(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim().slice(0, 80) : "";
}

export function countSubmissions(rows: ClubSubmissionRow[]): SubmissionCounts {
  return {
    total: rows.length,
    approved: rows.filter((row) => row.status === "approved").length,
    pending: rows.filter((row) => row.status === "pending").length,
    rejected: rows.filter((row) => row.status === "rejected").length,
  };
}

export function filterSubmissions(
  rows: ClubSubmissionRow[],
  filter: ClubSubmissionsFilter,
): ClubSubmissionRow[] {
  const query = filter.query.toLowerCase();

  return rows.filter((row) => {
    if (filter.status !== "all" && row.status !== filter.status) return false;
    if (!query) return true;
    return (
      row.eventTitle.toLowerCase().includes(query) ||
      row.category.toLowerCase().includes(query)
    );
  });
}
