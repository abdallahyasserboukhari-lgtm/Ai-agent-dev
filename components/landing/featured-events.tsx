import { ArrowRight, Calendar } from "lucide-react";

export type FeaturedEvent = {
  id: string;
  title: string;
  dateLabel: string;
  description: string;
};

type FeaturedEventsProps = {
  events: FeaturedEvent[];
};

export function FeaturedEvents({ events }: FeaturedEventsProps) {
  return (
    <section aria-labelledby="featured-events-heading" className="mx-auto w-full max-w-[1280px] px-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-6">
          <p className="flex items-center gap-3 text-caption font-semibold tracking-wider text-warm-off-white uppercase">
            <span aria-hidden="true" className="h-0.5 w-10 bg-crimson-red" />
            Featured events
          </p>
          <h2
            id="featured-events-heading"
            className="font-display text-[3.5rem] leading-[0.95] font-extrabold uppercase md:text-[5rem]"
          >
            Coming <span className="text-crimson-red">up.</span>
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 text-sm font-medium text-warm-off-white/80">
          View all events <ArrowRight aria-hidden="true" className="size-4" />
        </span>
      </div>

      {events.length === 0 ? (
        <p className="mt-12 rounded-lg border border-pure-white/15 p-8 text-base text-warm-off-white/80">
          No approved events yet. Approved events will appear here.
        </p>
      ) : (
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {events.map((event) => (
            <li
              key={event.id}
              className="flex flex-col overflow-hidden rounded-lg border border-pure-white/15 bg-near-black"
            >
              <div aria-hidden="true" className="aspect-[16/10] bg-dark-burgundy" />
              <div className="flex flex-1 flex-col gap-3 p-6">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Calendar aria-hidden="true" className="size-4 text-warm-off-white/80" />
                  {event.dateLabel}
                </p>
                <h3 className="font-display text-[1.75rem] leading-none font-extrabold uppercase">
                  {event.title}
                </h3>
                <p className="text-sm text-warm-off-white/80">{event.description}</p>
                <span className="mt-auto flex items-center justify-end gap-1.5 pt-4">
                  <span className="inline-flex items-center gap-1.5 border-b border-crimson-red pb-0.5 text-sm font-semibold text-crimson-red">
                    Register
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
