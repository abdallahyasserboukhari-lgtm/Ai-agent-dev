import Link from "next/link";
import { Search } from "lucide-react";
import type { SubmissionCounts, SubmissionStatusFilter } from "@/lib/club/types";

const tabs: { value: SubmissionStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function buildSubmissionsHref(status: SubmissionStatusFilter, query: string): string {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (query) params.set("q", query);
  const search = params.toString();
  return search ? `/club/submissions?${search}` : "/club/submissions";
}

type SubmissionFiltersProps = {
  status: SubmissionStatusFilter;
  query: string;
  counts?: SubmissionCounts | null;
};

export function SubmissionFilters({ status, query, counts = null }: SubmissionFiltersProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <nav
        aria-label="Filter submissions by status"
        className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-pure-white/10 bg-surface p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => {
          const active = tab.value === status;
          const count = counts
            ? tab.value === "all"
              ? counts.total
              : counts[tab.value]
            : null;

          return (
            <Link
              key={tab.value}
              href={buildSubmissionsHref(tab.value, query)}
              aria-current={active ? "true" : undefined}
              className={`inline-flex h-8 shrink-0 items-center rounded-md px-3 text-sm transition-colors ${
                active
                  ? "bg-pure-white/10 font-medium text-pure-white"
                  : "text-warm-off-white/65 hover:text-pure-white"
              }`}
            >
              {tab.label}
              {count !== null ? ` (${count})` : ""}
            </Link>
          );
        })}
      </nav>

      <form
        action="/club/submissions"
        method="get"
        role="search"
        className="relative w-full md:w-64"
      >
        {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
        <label htmlFor="club-submission-search" className="sr-only">
          Search submissions
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-warm-off-white/55"
        />
        <input
          id="club-submission-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search submissions..."
          className="h-9 w-full rounded-md border border-pure-white/10 bg-surface pr-3 pl-10 text-sm text-pure-white placeholder:text-warm-off-white/45 focus:border-pure-white/30"
        />
      </form>
    </div>
  );
}
