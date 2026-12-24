import { Code, CalendarPlus, Users, type LucideIcon } from "lucide-react";

const steps: { number: string; title: string; description: string; Icon: LucideIcon }[] = [
  {
    number: "01",
    title: "Discover",
    description: "Find the hackathon that fits your weekend.",
    Icon: CalendarPlus,
  },
  {
    number: "02",
    title: "Team up",
    description: "Match with builders who cover your gaps.",
    Icon: Users,
  },
  {
    number: "03",
    title: "Build",
    description: "Ship your project and put it on the record.",
    Icon: Code,
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="mx-auto w-full max-w-[1280px] px-6 py-24">
      <div className="flex flex-col gap-12 lg:flex-row lg:items-stretch lg:gap-14">
        <div className="flex flex-col gap-6 lg:w-80 lg:shrink-0">
          <p className="flex items-center gap-3 text-caption font-semibold tracking-wider text-warm-off-white uppercase">
            <span aria-hidden="true" className="h-0.5 w-10 bg-crimson-red" />
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="font-display text-[3.5rem] leading-[0.95] font-extrabold uppercase md:text-[4.5rem]"
          >
            Three
            <br />
            moves
            <span className="text-crimson-red">.</span>
          </h2>
        </div>

        <span aria-hidden="true" className="hidden w-px bg-pure-white/20 lg:block" />

        <ol className="grid flex-1 gap-10 md:grid-cols-3 md:gap-8">
          {steps.map(({ number, title, description, Icon }) => (
            <li key={number} className="flex flex-col gap-4">
              <span className="flex size-16 items-center justify-center rounded-lg border border-pure-white/15 bg-pure-white/5">
                <Icon aria-hidden="true" className="size-7" strokeWidth={1.75} />
              </span>
              <span className="font-display text-2xl font-bold text-crimson-red">{number}</span>
              <h3 className="font-display text-3xl font-extrabold uppercase">{title}</h3>
              <p className="text-base text-warm-off-white/80">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
