import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { LogoLockup } from "@/components/brand/logo";
import { Avatar } from "@/components/student/avatar";
import {
  StudentSidebarNav,
  StudentSidebarNavFallback,
} from "@/components/student/student-sidebar-nav";
import { getStudentShellData } from "@/lib/student/data";

export function StudentSidebar() {
  return (
    <aside className="flex flex-col gap-5 border-b border-pure-white/10 bg-sidebar p-4 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:gap-8 md:border-r md:border-b-0 md:p-5">
      <LogoLockup />
      <p className="hidden text-xs font-semibold tracking-wider text-warm-off-white/55 uppercase md:block">
        Student
      </p>
      <Suspense fallback={<StudentSidebarNavFallback />}>
        <StudentSidebarNav />
      </Suspense>
      <div className="md:mt-auto">
        <Suspense fallback={<StudentUserBlockFallback />}>
          <StudentUserBlock />
        </Suspense>
      </div>
    </aside>
  );
}

async function StudentUserBlock() {
  const result = await getStudentShellData();

  if (result.state === "unavailable") {
    return <UserBlock name="Student" meta="Profile unavailable" hasProfile={false} />;
  }

  return (
    <UserBlock
      name={result.data.profile.fullName}
      meta={result.data.profile.email}
      hasProfile
    />
  );
}

function UserBlock({
  name,
  meta,
  hasProfile,
}: {
  name: string;
  meta: string;
  hasProfile: boolean;
}) {
  return (
    <div className="flex items-center gap-3 border-t border-pure-white/10 pt-4">
      <Avatar name={hasProfile ? name : undefined} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-pure-white">{name}</p>
        <p className="truncate text-xs text-warm-off-white/55">{meta}</p>
      </div>
      <button
        type="button"
        disabled
        aria-label="Log out (not available yet)"
        title="Log out is not available yet"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-warm-off-white/55 disabled:cursor-not-allowed">
        <LogOut aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

function StudentUserBlockFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center gap-3 border-t border-pure-white/10 pt-4">
      <div className="size-8 shrink-0 rounded-full bg-pure-white/10" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="h-3 w-24 rounded bg-pure-white/10" />
        <div className="h-2.5 w-32 rounded bg-pure-white/5" />
      </div>
    </div>
  );
}