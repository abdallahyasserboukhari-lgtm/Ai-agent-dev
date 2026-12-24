import { StudentTopbarActions } from "@/components/student/student-page-header";

export function StudentDetailFallback() {
  return (
    <div className="flex flex-col" aria-busy="true">
      <div className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-pure-white/10 py-4">
        <div className="h-4 w-40 rounded bg-pure-white/10" />
        <StudentTopbarActions />
      </div>
      <div className="flex flex-col gap-6 pt-8">
        <div className="flex flex-col gap-2.5">
          <div className="h-8 w-56 rounded bg-pure-white/10" />
          <div className="h-4 w-48 rounded bg-pure-white/5" />
        </div>
        <div className="h-28 rounded-xl border border-pure-white/10 bg-panel" />
        <span className="sr-only">Loading</span>
      </div>
    </div>
  );
}
