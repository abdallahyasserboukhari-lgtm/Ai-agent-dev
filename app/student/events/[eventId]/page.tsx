import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventWorkspaceView } from "@/components/student/event-workspace-view";
import { StudentDetailFallback } from "@/components/student/student-page-fallback";
import { getEventWorkspace } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "Event workspace",
};

type EventWorkspacePageProps = {
  params: Promise<{ eventId: string }>;
};

export default function EventWorkspacePage({ params }: EventWorkspacePageProps) {
  return (
    <Suspense fallback={<StudentDetailFallback />}>
      <EventWorkspaceContent params={params} />
    </Suspense>
  );
}

async function EventWorkspaceContent({ params }: EventWorkspacePageProps) {
  const { eventId } = await params;
  const result = await getEventWorkspace(eventId);

  if (result.state === "not_found") {
    notFound();
  }

  const isOk = result.state === "ok";

  return (
    <EventWorkspaceView
      event={isOk ? result.data.event : null}
      teams={isOk ? result.data.teams : null}
    />
  );
}
