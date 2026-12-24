import type { ReactNode } from "react";
import { Calendar, MapPin, Users } from "lucide-react";
import { EventStatusPill } from "@/components/student/event-status-pill";
import { formatEventFormat } from "@/lib/student/format";
import type { EventWorkspaceEvent } from "@/lib/student/types";

type EventMetaItemProps = {
  icon?: ReactNode;
  label: string;
  children: ReactNode;
  uppercase?: boolean;
};

export function EventMetaItem({
  icon,
  label,
  children,
  uppercase = false,
}: EventMetaItemProps) {
  return (
    <div className="flex items-start gap-2.5">
      {icon ? <span className="mt-0.5 text-warm-off-white/55">{icon}</span> : null}
      <div className="flex flex-col gap-1">
        <span
          className={`text-[11px] text-warm-off-white/55 ${
            uppercase ? "font-medium tracking-wider uppercase" : ""
          }`}
        >
          {label}
        </span>
        <span className="text-sm font-medium text-pure-white md:text-[15px]">
          {children}
        </span>
      </div>
    </div>
  );
}

type EventInfoCardProps = {
  event: EventWorkspaceEvent | null;
};

export function EventInfoCard({ event }: EventInfoCardProps) {
  if (!event) {
    return (
      <section
        aria-label="Event details"
        className="rounded-xl border border-pure-white/10 bg-panel"
      >
        <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-10 text-center">
          <p className="text-base font-medium text-pure-white">Event details unavailable</p>
          <p className="text-sm text-warm-off-white/60">The database is not connected.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Event details"
      className="rounded-xl border border-pure-white/10 bg-panel p-5 md:p-6"
    >
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
        <EventMetaItem
          icon={<Calendar aria-hidden="true" className="size-4" />}
          label="Date"
        >
          {event.dateRange}
        </EventMetaItem>
        <EventMetaItem
          icon={<Users aria-hidden="true" className="size-4" />}
          label="Format"
        >
          {formatEventFormat(event.format)}
        </EventMetaItem>
        <EventMetaItem
          icon={<MapPin aria-hidden="true" className="size-4" />}
          label="Location"
        >
          {event.location}
        </EventMetaItem>
        <EventMetaItem label="Status">
          <EventStatusPill status={event.status} />
        </EventMetaItem>
      </div>
      <div className="my-5 h-px bg-pure-white/10" />
      <p className="text-sm text-warm-off-white/65">{event.description}</p>
    </section>
  );
}
