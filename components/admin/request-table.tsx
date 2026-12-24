import type { ReactNode } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/admin/empty-state";
import type { ReadResult } from "@/lib/admin/types";

export type RequestColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
};

type RequestTableProps<T extends { id: string }> = {
  columns: RequestColumn<T>[];
  result: ReadResult<T>;
};

export function RequestTable<T extends { id: string }>({ columns, result }: RequestTableProps<T>) {
  const emptyState =
    result.state === "unavailable"
      ? {
          title: "Requests unavailable",
          description: "The database is not connected.",
        }
      : result.state === "ok" && result.rows.length === 0
        ? { title: "No requests yet", description: "Submitted requests will appear here." }
        : null;

  const header = (
    <thead className="bg-table-head">
      <tr>
        {columns.map((column) => (
          <th
            key={column.key}
            scope="col"
            className="border-b border-pure-white/10 px-5 py-4 text-left text-xs font-medium tracking-wider whitespace-nowrap text-warm-off-white/70 uppercase"
          >
            {column.header}
          </th>
        ))}
      </tr>
    </thead>
  );

  if (emptyState) {
    return (
      <>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse">
            {header}
            <tbody>
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState {...emptyState} />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="md:hidden">
          <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full border-collapse">{header}</table>
          </div>
          <EmptyState {...emptyState} />
        </div>
      </>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse">
        {header}
        <tbody>
          {result.state === "ok" &&
            result.rows.map((row) => (
              <tr key={row.id} className="border-b border-pure-white/10 last:border-b-0">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 align-middle text-base">
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export function DetailsLink({ href }: { href: string }) {
  return (
    <Link href={href} className="text-sm font-medium text-crimson-red transition-colors hover:text-status-upcoming">
      Details
    </Link>
  );
}

export function DisabledDetailsButton() {
  return (
    <button
      type="button"
      disabled
      className="cursor-not-allowed text-sm font-medium text-warm-off-white/40"
    >
      Details
    </button>
  );
}
