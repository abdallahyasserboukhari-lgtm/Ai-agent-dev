"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { StatusFilter } from "@/lib/admin/types";

const filterLabels: Record<StatusFilter, string> = {
  all: "All requests",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

type StatusFilterProps = {
  value: StatusFilter;
  basePath: string;
};

export function StatusFilterSelect({ value, basePath }: StatusFilterProps) {
  const router = useRouter();

  return (
    <div className="relative inline-flex">
      <select
        aria-label="Filter by status"
        value={value}
        onChange={(event) => router.push(`${basePath}?status=${event.target.value}`)}
        className="h-11 w-full appearance-none rounded-md border border-pure-white/15 bg-panel pr-10 pl-4 text-base text-pure-white"
      >
        {(Object.keys(filterLabels) as StatusFilter[]).map((option) => (
          <option key={option} value={option}>
            {filterLabels[option]}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-warm-off-white/70"
      />
    </div>
  );
}
