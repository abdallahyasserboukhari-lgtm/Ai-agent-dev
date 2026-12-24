import { Check } from "lucide-react";

export function ClubTopbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-pure-white/10 px-5 md:px-8">
      <p className="text-sm text-warm-off-white/70">Club Portal</p>
      <span className="inline-flex h-9 items-center gap-2 rounded-md border border-pure-white/10 bg-surface px-3 text-sm font-semibold text-pure-white">
        <Check aria-hidden="true" className="size-4 text-crimson-red" />
        CLUB
      </span>
    </header>
  );
}
