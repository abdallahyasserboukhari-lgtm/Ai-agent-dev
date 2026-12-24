import { Calendar } from "lucide-react";
import type { ReactNode } from "react";

type DateChipProps = {
  children: ReactNode;
};

export function DateChip({ children }: DateChipProps) {
  return (
    <span className="inline-flex h-10 items-center gap-2.5 rounded-full whitespace-nowrap bg-pure-white/10 px-4 text-sm text-pure-white">
      <Calendar aria-hidden="true" className="size-4 text-warm-off-white/80" />
      {children}
    </span>
  );
}
