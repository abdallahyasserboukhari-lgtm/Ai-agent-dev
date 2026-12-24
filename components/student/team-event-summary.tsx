import { ArrowRight, Calendar, Users } from "lucide-react";
import { EventMetaItem } from "@/components/student/event-info-card";
import { EventStatusPill } from "@/components/student/event-status-pill";
import { StudentTextLink } from "@/components/student/student-button";
import { formatEventFormat } from "@/lib/student/format";
import type { TeamSpaceTeam } from "@/lib/student/types";

type TeamEventSummaryProps = {
  team: TeamSpaceTeam | null;
};

export function TeamEventSummary({ team }: TeamEventSummaryProps) {
  if (!team) {
    return (
      <section
        aria-label="Event summary"
        className="rounded-xl border border-pure-white/10 bg-panel"
      >
        <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-8 text-center">
          <p className="text-base font-medium text-pure-white">Event details unavailable</p>
          <p className="text-sm text-warm-off-white/60">The database is not connected.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Event summary"
      className="flex flex-col gap-5 rounded-xl border border-pure-white/10 bg-panel p-5 md:flex-row md:items-center md:justify-between md:p-6"
    >
      <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
        <EventMetaItem
          uppercase
          icon={<Calendar aria-hidden="true" className="size-4" />}
          label="Event"
        >
          {team.eventTitle}
        </EventMetaItem>
        <EventMetaItem
          uppercase
          icon={<Calendar aria-hidden="true" className="size-4" />}
          label="Date"
        >
          {team.dateRange}
        </EventMetaItem>
        <EventMetaItem
          uppercase
          icon={<Users aria-hidden="true" className="size-4" />}
          label="Format"
        >
          {formatEventFormat(team.format)}
        </EventMetaItem>
        <EventMetaItem uppercase label="Status">
          <EventStatusPill status={team.status} />
        </EventMetaItem>
      </div>
      <StudentTextLink
        href={`/student/events/${team.eventId}`}
        className="shrink-0 self-start md:self-auto"
      >
        View Event <ArrowRight aria-hidden="true" className="size-4" />
      </StudentTextLink>
    </section>
  );
}
