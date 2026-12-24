import type { Metadata } from "next";
import {
  EventWorkspaceEmptyView,
  EventWorkspaceView,
} from "@/components/student/event-workspace-view";
import { getActiveEventWorkspace } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "Event workspace",
};

export default async function StudentEventWorkspacePage() {
  const result = await getActiveEventWorkspace();

  if (result.state === "not_found") {
    return <EventWorkspaceEmptyView />;
  }

  const isOk = result.state === "ok";

  return (
    <EventWorkspaceView
      event={isOk ? result.data.event : null}
      teams={isOk ? result.data.teams : null}
    />
  );
}
