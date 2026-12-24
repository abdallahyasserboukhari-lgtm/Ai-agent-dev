import { Search } from "lucide-react";

type SearchInputProps = {
  id?: string;
};

export function SearchInput({ id = "event-search" }: SearchInputProps) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        Search events
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-warm-off-white/70"
      />
      <input
        id={id}
        type="search"
        placeholder="Search events..."
        className="h-14 w-full rounded-lg border border-pure-white/10 bg-pure-white/5 pr-4 pl-12 text-base text-pure-white placeholder:text-warm-off-white/60"
      />
    </div>
  );
}
