import type { ReactNode } from "react";
import { StudentEmptyState } from "@/components/student/empty-state";

export type StudentTableColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
};

type StudentTableProps<T extends { id: string }> = {
  label: string;
  columns: StudentTableColumn<T>[];
  rows: T[] | null;
  unavailableTitle: string;
  unavailableDescription: string;
  emptyTitle?: string;
  emptyDescription?: string;
  minWidthClassName?: string;
};

export function StudentTable<T extends { id: string }>({
  label,
  columns,
  rows,
  unavailableTitle,
  unavailableDescription,
  emptyTitle = "Nothing here yet",
  emptyDescription = "New records will appear here.",
  minWidthClassName = "min-w-[640px]",
}: StudentTableProps<T>) {
  const emptyState =
    rows === null
      ? { title: unavailableTitle, description: unavailableDescription }
      : rows.length === 0
        ? { title: emptyTitle, description: emptyDescription }
        : null;

  return (
    <div className="overflow-hidden rounded-xl border border-pure-white/10 bg-panel">
      <div className="overflow-x-auto">
        <table className={`w-full border-collapse ${minWidthClassName}`}>
          <caption className="sr-only">{label}</caption>
          <thead className="bg-table-head">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`border-b border-pure-white/10 px-5 py-3.5 text-xs font-medium tracking-wider whitespace-nowrap text-warm-off-white/65 uppercase ${
                    column.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {emptyState ? (
              <tr>
                <td colSpan={columns.length}>
                  <StudentEmptyState
                    title={emptyState.title}
                    description={emptyState.description}
                    className="py-16"
                  />
                </td>
              </tr>
            ) : (
              rows?.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-pure-white/10 last:border-b-0"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-5 py-4 align-middle text-[15px] text-pure-white ${
                        column.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
