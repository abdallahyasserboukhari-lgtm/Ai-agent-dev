import type { Metadata } from "next";
import { TeamSpaceEmptyView, TeamSpaceView } from "@/components/student/team-space-view";
import { getActiveTeamSpace } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "Team space",
};

export default async function StudentTeamSpacePage() {
  const result = await getActiveTeamSpace();

  if (result.state === "not_found") {
    return <TeamSpaceEmptyView />;
  }

  const isOk = result.state === "ok";

  return (
    <TeamSpaceView
      team={isOk ? result.data.team : null}
      members={isOk ? result.data.members : null}
      parentHref="/student/event-workspace"
    />
  );
}
