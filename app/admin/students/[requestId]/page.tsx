import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPanel } from "@/components/admin/admin-panel";
import { PageHeader } from "@/components/admin/page-header";
import { RequestStatusLabel } from "@/components/admin/request-status";

export const metadata: Metadata = { title: "Student request" };

type Props = { params: Promise<{ requestId: string }> };

export default async function StudentRequestDetailPage({ params }: Props) {
  const { requestId } = await params;
  // In UI-only phase, request data is not available via Clerk.
  // Show unavailable state consistent with temporary production gate.
  return (
    <>
      <PageHeader title="Student request" description="Review student information, university details, and submitted skills." />
      <AdminPanel title="Request unavailable" description="The database is not connected.">
        <div className="p-6 text-sm text-warm-off-white/70">This request could not be loaded.</div>
      </AdminPanel>
    </>
  );
}