import { Menu } from "lucide-react";
import { LogoLockup } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/ui/nav-link";

export const primaryNavItems = [
  { label: "Events" },
  { label: "Clubs" },
  { label: "Teams" },
  { label: "About" },
];

function AuthActions({ mobile = false }: { mobile?: boolean }) {
  if (mobile) {
    return (
      <div className="flex flex-col gap-2">
        <Button variant="outline" size="md" href="/sign-in" className="w-full">
          Log in
        </Button>
        <Button variant="primary" size="md" href="/sign-up" className="w-full">
          Sign up
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" href="/sign-in">
        Log in
      </Button>
      <Button variant="primary" size="sm" href="/sign-up">
        Sign up
      </Button>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="relative z-20">
      <div className="mx-auto flex h-20 w-full max-w-[1280px] items-center justify-between gap-6 px-6">
        <div className="flex items-center gap-4">
          <LogoLockup />
          <span aria-hidden="true" className="hidden h-6 w-px bg-pure-white/25 sm:block" />
        </div>

        <div className="hidden items-center gap-8 md:flex">
          <nav aria-label="Primary" className="flex items-center gap-7">
            {primaryNavItems.map((item) => (
              <NavLink key={item.label}>{item.label}</NavLink>
            ))}
          </nav>
          <div className="flex w-[184px] shrink-0 justify-end">
            <AuthActions />
          </div>
        </div>

        <details className="group relative md:hidden">
          <summary
            aria-label="Open menu"
            className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md border border-pure-white/20 [&::-webkit-details-marker]:hidden"
          >
            <Menu aria-hidden="true" className="size-5" />
          </summary>
          <div className="absolute right-0 z-10 mt-3 flex w-64 flex-col gap-4 rounded-lg border border-pure-white/10 bg-near-black p-5 shadow-lg">
            <nav aria-label="Mobile" className="flex flex-col gap-4">
              {primaryNavItems.map((item) => (
                <NavLink key={item.label}>{item.label}</NavLink>
              ))}
            </nav>
            <AuthActions mobile />
          </div>
        </details>
      </div>
    </header>
  );
}