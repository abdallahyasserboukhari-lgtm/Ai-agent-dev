import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudentDetailFallback } from "@/components/student/student-page-fallback";
import { TeamSpaceView } from "@/components/student/team-space-view";
import { getTeamSpace } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "Team space",
};

type TeamSpacePageProps = {
  params: Promise<{ teamId: string }>;
};

export default function TeamSpacePage({ params }: TeamSpacePageProps) {
  return (
    <Suspense fallback={<StudentDetailFallback />}>
      <TeamSpaceContent params={params} />
    </Suspense>
  );
}

async function TeamSpaceContent({ params }: TeamSpacePageProps) {
  const { teamId } = await params;
  const result = await getTeamSpace(teamId);

  if (result.state === "not_found") {
    notFound();
  }

  const isOk = result.state === "ok";
  const team = isOk ? result.data.team : null;
  const members = isOk ? result.data.members : null;
  const parentHref = team ? `/student/events/${team.eventId}` : "/student/events";

  return <TeamSpaceView team={team} members={members} parentHref={parentHref} />;
}
