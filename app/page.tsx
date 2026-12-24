import { CtaBanner } from "@/components/landing/cta-banner";
import { FeaturedEvents } from "@/components/landing/featured-events";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SiteFooter } from "@/components/layout/site-footer";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<header className="h-20" />}><SiteHeader /></Suspense>
      <main className="flex flex-1 flex-col gap-8">
        <Hero />
        <HowItWorks />
        <FeaturedEvents events={[]} />
        <CtaBanner />
      </main>
      <SiteFooter />
    </div>
  );
}
