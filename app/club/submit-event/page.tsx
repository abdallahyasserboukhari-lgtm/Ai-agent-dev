import type { Metadata } from "next";
import { ClubPageHeader } from "@/components/club/club-page-header";
import { SubmitEventForm } from "@/components/club/submit-event-form";

export const metadata: Metadata = {
  title: "Submit event",
};

export default function SubmitEventPage() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <ClubPageHeader
        title="Submit Event"
        description="Provide required event details and registration link for admin review."
      />
      <SubmitEventForm />
    </div>
  );
}
