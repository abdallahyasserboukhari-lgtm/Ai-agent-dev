import { Check } from "lucide-react";

export function AdminTopbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-pure-white/10 px-6 md:px-12">
      <p className="text-sm text-warm-off-white/70">Administration</p>
      <span className="inline-flex h-9 items-center gap-2 rounded-md bg-panel px-3 text-sm font-semibold">
        <Check aria-hidden="true" className="size-4 text-crimson-red" />
        ADMIN
      </span>
    </header>
  );
}