import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export function CtaBanner() {
  return (
    <section aria-labelledby="cta-heading" className="mx-auto w-full max-w-[1280px] px-6 py-24">
      <div className="relative isolate overflow-hidden rounded-lg border border-pure-white/10 px-6 py-12 md:px-12 md:py-16">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 [background:linear-gradient(115deg,var(--color-near-black)_0%,var(--color-dark-burgundy)_40%,var(--color-crimson-red)_100%)]"
        />
        <LogoMark className="absolute top-1/2 left-8 hidden h-32 w-auto -translate-y-1/2 text-crimson-red/40 lg:block" />

        <div className="relative flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-12 lg:pl-44">
          <h2
            id="cta-heading"
            className="font-display text-[3rem] leading-[0.95] font-extrabold uppercase md:text-[4rem]"
          >
            Your ideas.
            <br />
            Our <span className="text-crimson-red lg:text-pure-white">platform.</span>
          </h2>
          <span aria-hidden="true" className="hidden h-24 w-px bg-pure-white/30 lg:block" />
          <div className="flex flex-col gap-6 lg:max-w-xs">
            <p className="text-base text-warm-off-white/90">
              Join HackForge today and be part of a vibrant community of students,
              developers and innovators.
            </p>
            <Button variant="secondary" href="/sign-up" className="w-fit">
              Get Started <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
