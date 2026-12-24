import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { StudentSidebar } from "@/components/student/student-sidebar";

export default function StudentLayout({ children }: { children: ReactNode }) {
  // Student routes stay hidden in production until Clerk authentication and
  // the server-side approved-student check are implemented. Replace this gate
  // with real auth and approval checks in the authentication/student prompt.
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-near-black text-pure-white md:flex-row">
      <StudentSidebar />
      <main className="flex min-h-screen flex-1 flex-col px-5 md:px-8">{children}</main>
    </div>
  );
}
