import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-near-black">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-20 w-full bg-[linear-gradient(to_right,var(--color-near-black)_0%,transparent_50%),linear-gradient(160deg,var(--color-dark-burgundy)_0%,var(--color-near-black)_75%)] md:w-[58%]"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 left-[50%] -z-10 hidden h-[32%] w-[9%] -skew-x-[28deg] bg-crimson-red/85 md:block"
      />
      <div
        aria-hidden="true"
        className="absolute right-0 bottom-0 -z-10 h-[20%] w-[22%] bg-crimson-red [clip-path:polygon(100%_0,100%_100%,0_100%)]"
      />

      <div className="mx-auto flex min-h-[640px] w-full max-w-[1280px] items-center px-6 py-24 md:min-h-[720px]">
        <div className="flex max-w-2xl flex-col gap-8">
          <p className="flex items-center gap-3 text-caption font-semibold tracking-wider text-warm-off-white uppercase">
            <span aria-hidden="true" className="h-0.5 w-10 bg-crimson-red" />
            The ultimate hackathon platform
          </p>
          <h1 className="font-display text-[2.75rem] leading-[0.95] font-extrabold uppercase md:text-[5.5rem]">
            Build ideas.
            <br />
            Find your
            <br />
            <span className="text-crimson-red">people.</span>
            <br />
            Make it happen.
          </h1>
          <p className="max-w-md text-xl leading-8 text-warm-off-white/90">
            Discover hackathons, connect with students, and turn ideas into projects.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button variant="primary" disabled>
              Explore Events <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
            <Button variant="outline" href="/sign-up">
              Join HackForge
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
