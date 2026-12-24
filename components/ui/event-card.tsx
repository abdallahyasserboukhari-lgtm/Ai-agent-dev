import { ArrowRight, MapPin } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { DateChip } from "@/components/ui/date-chip";

type EventCardProps = {
  tag: string;
  title: string;
  description: string;
  date: string;
  location: string;
};

export function EventCard({
  tag,
  title,
  description,
  date,
  location,
}: EventCardProps) {
  return (
    <article className="flex flex-col gap-6 rounded-lg border border-pure-white/15 bg-near-black p-4 md:flex-row md:items-stretch">
      <div className="flex aspect-video items-center justify-center overflow-hidden rounded-md bg-dark-burgundy md:aspect-auto md:w-[45%]">
        <LogoMark className="h-14 w-auto text-crimson-red" />
      </div>
      <div className="flex flex-1 flex-col justify-center gap-4 px-2 py-2 md:px-4">
        <span className="inline-flex w-fit rounded-full bg-cobalt-accent px-4 py-1.5 text-caption font-semibold uppercase tracking-wider text-pure-white">
          {tag}
        </span>
        <h3 className="text-h2 text-pure-white">{title}</h3>
        <p className="text-base text-warm-off-white/85">{description}</p>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-4 text-caption text-warm-off-white/85">
            <DateChip>{date}</DateChip>
            <span className="inline-flex items-center gap-1.5 text-sm">
              <MapPin aria-hidden="true" className="size-4" />
              {location}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 border-b-2 border-crimson-red pb-1 text-sm font-semibold text-crimson-red">
            Register
            <ArrowRight aria-hidden="true" className="size-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
