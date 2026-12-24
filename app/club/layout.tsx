import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { ClubSidebar } from "@/components/club/club-sidebar";
import { ClubTopbar } from "@/components/club/club-topbar";

export default function ClubLayout({ children }: { children: ReactNode }) {
  // Club routes stay hidden in production until real authentication and the
  // server-side approved-club check are implemented. Development renders the
  // club console for UI review only.
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-near-black text-pure-white md:flex-row">
      <ClubSidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <ClubTopbar />
        <main className="flex flex-1 flex-col gap-6 px-5 pb-12 md:px-8">{children}</main>
      </div>
    </div>
  );
}
