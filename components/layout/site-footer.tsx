import { LogoLockup } from "@/components/brand/logo";
import { primaryNavItems } from "@/components/layout/site-header";
import { NavLink } from "@/components/ui/nav-link";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1280px] px-6">
      <div className="flex flex-col gap-6 border-t border-pure-white/10 py-10 md:flex-row md:items-center md:gap-8">
        <div className="flex items-center gap-4">
          <LogoLockup />
          <span aria-hidden="true" className="hidden h-6 w-px bg-pure-white/25 md:block" />
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-6">
          {primaryNavItems.map((item) => (
            <NavLink key={item.label}>{item.label}</NavLink>
          ))}
        </nav>
        <p className="text-base font-semibold text-crimson-red md:ml-auto">
          Build. Collaborate. Innovate.
        </p>
      </div>
    </footer>
  );
}
