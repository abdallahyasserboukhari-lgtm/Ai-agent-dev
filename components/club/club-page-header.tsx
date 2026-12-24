import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { ClubButton } from "@/components/club/club-button";

export function SubmitEventAction() {
  return (
    <ClubButton href="/club/submit-event">
      <Plus aria-hidden="true" className="size-4" />
      Submit Event
    </ClubButton>
  );
}

type ClubPageHeaderProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function ClubPageHeader({ title, description, action }: ClubPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 pt-6 md:pt-8">
      <div className="flex min-w-0 flex-col gap-2">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-tight text-pure-white">
          {title}
        </h1>
        <p className="text-base text-warm-off-white/65">{description}</p>
      </div>
      {action}
    </div>
  );
}
