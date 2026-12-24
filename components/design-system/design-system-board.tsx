import type { ReactNode } from "react";
import {
  ArrowRight,
  Bell,
  Bookmark,
  Calendar,
  Code,
  ExternalLink,
  Landmark,
  Menu,
  Search,
  Trophy,
  Users,
  MapPin,
} from "lucide-react";
import { LogoLockup, LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { DateChip } from "@/components/ui/date-chip";
import { EventCard } from "@/components/ui/event-card";
import { NavLink } from "@/components/ui/nav-link";
import { SearchInput } from "@/components/ui/search-input";
import { StatusLabel } from "@/components/ui/status-label";

const colors = [
  { name: "Near Black", hex: "#0B0809", className: "bg-near-black" },
  { name: "Dark Burgundy", hex: "#2D1213", className: "bg-dark-burgundy" },
  { name: "Crimson Red", hex: "#E02838", className: "bg-crimson-red" },
  { name: "Warm Off-White", hex: "#F1F0EA", className: "bg-warm-off-white" },
  { name: "Pure White", hex: "#FEFEFE", className: "bg-pure-white" },
  { name: "Muted Gray", hex: "#6B6769", className: "bg-muted-gray" },
  { name: "Cobalt Accent", hex: "#334CEE", className: "bg-cobalt-accent" },
];

const typeScale = [
  { name: "H1", size: "64px", weight: "ExtraBold" },
  { name: "H2", size: "40px", weight: "Bold" },
  { name: "H3", size: "24px", weight: "Semibold" },
  { name: "H4", size: "18px", weight: "Semibold" },
  { name: "Body", size: "16px", weight: "Regular" },
  { name: "Body Small", size: "14px", weight: "Regular" },
  { name: "Caption", size: "12px", weight: "Medium" },
];

const spacing = [
  { px: "4px", className: "size-1" },
  { px: "8px", className: "size-2" },
  { px: "12px", className: "size-3" },
  { px: "16px", className: "size-4" },
  { px: "24px", className: "size-6" },
  { px: "32px", className: "size-8" },
  { px: "48px", className: "size-12" },
  { px: "64px", className: "size-16" },
];

const shadows = [
  { name: "Small", value: "0px 1px 2px\nrgba(0,0,0,0.1)", className: "shadow-sm" },
  { name: "Medium", value: "0px 4px 12px\nrgba(0,0,0,0.15)", className: "shadow-md" },
  { name: "Strong", value: "0px 12px 24px\nrgba(0,0,0,0.2)", className: "shadow-lg" },
];

const radii = [
  { px: "4px", name: "Small", className: "rounded-sm" },
  { px: "8px", name: "Medium", className: "rounded-md" },
  { px: "12px", name: "Large", className: "rounded-lg" },
];

const icons = [
  Calendar,
  Users,
  Landmark,
  Trophy,
  MapPin,
  ArrowRight,
  Search,
  Bookmark,
  Bell,
  Code,
  ExternalLink,
  Menu,
];

const navItems = ["Events", "Clubs", "Teams", "About"];

type Tone = "dark" | "light";

const panelTone: Record<Tone, string> = {
  dark: "border-pure-white/10 bg-near-black text-pure-white",
  light: "border-near-black/15 bg-warm-off-white text-near-black",
};

function Panel({
  title,
  tone = "dark",
  glow = false,
  className,
  children,
}: {
  title?: ReactNode;
  tone?: Tone;
  glow?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`relative isolate flex flex-col gap-6 overflow-hidden rounded-lg border p-6 ${panelTone[tone]} ${className ?? ""}`}
    >
      {glow && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 [background:radial-gradient(70%_70%_at_100%_100%,var(--color-dark-burgundy),transparent_70%)]"
        />
      )}
      {title && (
        <h2 className="flex items-center gap-3 text-h4 font-bold uppercase">
          <span aria-hidden="true" className="h-5 w-1 bg-crimson-red" />
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <span className="text-sm opacity-70">{children}</span>;
}

export function DesignSystemBoard() {
  return (
    <div className="min-h-screen bg-warm-off-white text-near-black">
      <h1 className="sr-only">HackForge design system</h1>

      <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 p-4 md:p-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Brand" glow>
            <div className="flex flex-col gap-8">
              <div className="flex items-center gap-5">
                <LogoMark className="h-14 w-auto shrink-0 text-crimson-red" />
                <span aria-hidden="true" className="h-14 w-px shrink-0 bg-pure-white/30" />
                <div className="flex flex-col">
                  <span className="text-4xl font-bold tracking-tight">HackForge</span>
                  <span className="text-sm opacity-80">Build. Collaborate. Innovate.</span>
                </div>
              </div>
              <div className="border-t border-pure-white/20" />
              <div className="flex flex-col items-center gap-3 py-4">
                <LogoMark className="h-14 w-auto text-crimson-red" />
                <span className="text-3xl font-bold tracking-tight">HackForge</span>
              </div>
            </div>
          </Panel>

          <Panel title="Typography">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                  <Label>Display Typeface</Label>
                  <p className="text-h1">
                    BUILD IDEAS.
                    <br />
                    FIND YOUR
                    <br />
                    <span className="text-crimson-red">PEOPLE.</span>
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Body Typeface</Label>
                  <p className="font-sans text-[3.5rem] leading-none font-semibold">
                    Inter
                  </p>
                  <p className="text-h3 font-normal opacity-60">
                    Aa Bb Cc 0123456789
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-4 border-t border-pure-white/15 pt-8">
                <Label>Type Scale</Label>
                <ul className="flex flex-col">
                  {typeScale.map((row) => (
                    <li
                      key={row.name}
                      className="grid grid-cols-[1fr_auto_auto] items-center gap-6 border-b border-pure-white/10 py-3 text-sm last:border-b-0"
                    >
                      <span className="font-semibold">{row.name}</span>
                      <span className="text-right opacity-80">{row.size}</span>
                      <span className="w-20 opacity-80">{row.weight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Panel>

          <Panel title="UI elements" glow>
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <Label>Buttons</Label>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary">
                    Explore Events <ArrowRight aria-hidden="true" className="size-4" />
                  </Button>
                  <Button variant="secondary">Join HackForge</Button>
                  <Button variant="outline">Learn More</Button>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Label>Nav Link</Label>
                <nav aria-label="Sample navigation" className="flex gap-8">
                  {navItems.map((item, index) => (
                    <NavLink key={item} active={index === 0}>
                      {item}
                    </NavLink>
                  ))}
                </nav>
              </div>
              <div className="flex flex-col gap-3">
                <Label>Date Chip</Label>
                <div>
                  <DateChip>Dec 14 – 15, 2026</DateChip>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Label>Status Labels</Label>
                <div className="flex flex-wrap gap-3">
                  <StatusLabel status="upcoming" />
                  <StatusLabel status="open" />
                  <StatusLabel status="closed" />
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Label>Search Input</Label>
                <SearchInput id="design-system-search" />
              </div>
            </div>
          </Panel>
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <Panel title="Colors" className="lg:col-span-2">
            <ul className="grid grid-cols-7 gap-3">
              {colors.map((color) => (
                <li key={color.name} className="flex min-w-0 flex-col gap-2">
                  <span
                    aria-hidden="true"
                    className={`aspect-square w-full rounded-md border border-pure-white/20 ${color.className}`}
                  />
                  <span className="text-xs font-semibold leading-tight">{color.name}</span>
                  <span className="text-[0.625rem] opacity-70">{color.hex}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Icons">
            <ul className="grid grid-cols-4 gap-y-8 justify-items-center">
              {icons.map((Icon, index) => (
                <li key={index}>
                  <Icon aria-hidden="true" className="size-8" strokeWidth={1.75} />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Event card example" className="lg:col-span-2">
            <EventCard
              tag="Hackathon"
              title="MIDNIGHT BUILD"
              description="Build. Compete. Innovate."
              date="Dec 14 – 15, 2026"
              location="Online"
            />
          </Panel>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_0.85fr_0.9fr]">
          <Panel
            title={
              <>
                Spacing system{" "}
                <span className="text-sm font-normal normal-case opacity-70">(4px base unit)</span>
              </>
            }
            tone="light"
          >
            <ul className="flex flex-wrap items-end gap-x-1.5 gap-y-4">
              {spacing.map((step) => (
                <li key={step.px} className="flex flex-col items-center gap-2">
                  <span className={`${step.className} rounded-md bg-near-black`} />
                  <span className="text-caption">{step.px}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Grid system" tone="light">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 text-sm">
                <span aria-hidden="true" className="h-px flex-1 bg-near-black" />
                <span className="whitespace-nowrap font-semibold">1280px (Container Width)</span>
                <span aria-hidden="true" className="h-px flex-1 bg-near-black" />
              </div>
              <div className="grid grid-cols-12 gap-2">
                {Array.from({ length: 12 }, (_, index) => (
                  <span key={index} className="h-40 rounded-sm bg-near-black/15" />
                ))}
              </div>
              <div className="flex items-start justify-between text-center text-sm">
                <span>
                  24px
                  <br />
                  <span className="text-caption opacity-70">(Margin)</span>
                </span>
                <span className="font-semibold">24px (Gutter)</span>
                <span>
                  24px
                  <br />
                  <span className="text-caption opacity-70">(Margin)</span>
                </span>
              </div>
            </div>
          </Panel>

          <Panel title="Shadows" tone="light">
            <ul className="flex flex-col gap-6">
              {shadows.map((shadow) => (
                <li key={shadow.name} className="flex items-center gap-4">
                  <span className={`size-10 shrink-0 rounded-md bg-near-black ${shadow.className}`} />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">{shadow.name}</span>
                    <span className="whitespace-pre text-caption opacity-70">{shadow.value}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Border radius" tone="light">
            <ul className="flex items-end justify-between gap-3">
              {radii.map((radius) => (
                <li key={radius.name} className="flex flex-col items-center gap-3 text-center">
                  <span className={`size-14 bg-near-black ${radius.className}`} />
                  <span className="text-sm">
                    {radius.px}
                    <br />
                    <span className="text-caption opacity-70">({radius.name})</span>
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </main>

      <footer className="bg-near-black text-pure-white">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-6 py-6 md:flex-row md:items-center md:gap-10 md:px-10">
          <LogoLockup />
          <span className="text-sm opacity-80 md:border-l md:border-pure-white/20 md:pl-10">
            Design System v1.0
          </span>
          <nav aria-label="Design system footer" className="flex flex-wrap gap-8 md:ml-auto">
            {navItems.map((item) => (
              <NavLink key={item}>{item}</NavLink>
            ))}
          </nav>
          <p className="text-base font-semibold text-crimson-red md:border-l md:border-pure-white/20 md:pl-10">
            Build. Collaborate. Innovate.
          </p>
        </div>
      </footer>
    </div>
  );
}
