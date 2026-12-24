import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";

function AdminShellFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-near-black px-6">
      <p role="status" className="text-sm text-warm-off-white/70">
        Loading administration…
      </p>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  // Admin routes stay hidden in production until real authentication and the
  // server-side admin check are integrated. Development renders the admin
  // console for UI review only.
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <Suspense fallback={<AdminShellFallback />}>
      <div className="flex min-h-screen flex-col bg-near-black md:flex-row">
        <AdminSidebar />
        <div className="flex flex-1 flex-col">
          <AdminTopbar />
          <main className="flex flex-1 flex-col gap-8 px-6 py-10 md:px-12">{children}</main>
        </div>
      </div>
    </Suspense>
  );
}
