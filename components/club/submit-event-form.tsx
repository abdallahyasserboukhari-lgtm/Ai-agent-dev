"use client";

import { useActionState, useState, type ReactNode } from "react";
import { Calendar, ChevronDown, Link as LinkIcon, Upload } from "lucide-react";
import { ClubButton } from "@/components/club/club-button";
import { AuthNotice } from "@/components/auth/auth-controls";
import { submitEventAction, type ClubActionResult } from "@/lib/club/actions";

const formatOptions = ["In-Person", "Online", "Hybrid"] as const;
type FormatOption = (typeof formatOptions)[number];
const categoryOptions = ["Coding", "Hackathon", "Design Sprint", "Capture The Flag"] as const;

const labelClasses = "mb-2 block text-[11px] font-medium tracking-wider text-warm-off-white/60 uppercase";
const inputBaseClasses = "h-10 w-full rounded-md border border-pure-white/10 bg-near-black text-sm text-pure-white placeholder:text-warm-off-white/40 focus:border-pure-white/30";
const sectionClasses = "flex flex-col gap-5 border-b border-pure-white/10 px-5 py-6 md:px-6";

function FieldLabel({ htmlFor, children, required = false }: { htmlFor: string; children: ReactNode; required?: boolean }) {
  return <label htmlFor={htmlFor} className={labelClasses}>{children}{required ? <span className="ml-0.5 text-crimson-red">*</span> : null}</label>;
}

function InputWithLeadingIcon({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <div className="relative"><span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-warm-off-white/50">{icon}</span>{children}</div>;
}

const initialState: ClubActionResult = null;

export function SubmitEventForm() {
  const [format, setFormat] = useState<FormatOption>("In-Person");
  const [state, formAction, isPending] = useActionState(submitEventAction, initialState);

  return (
    <form action={formAction} className="rounded-xl border border-pure-white/10 bg-surface">
      <div className={sectionClasses}>
        <h2 className="text-[15px] font-semibold text-pure-white">1. Event Details</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <FieldLabel htmlFor="club-event-title" required>Event Title</FieldLabel>
            <input id="club-event-title" name="eventTitle" type="text" required placeholder="Enter event title" className={`${inputBaseClasses} px-3.5`} />
          </div>
          <div>
            <FieldLabel htmlFor="club-event-category" required>Event Category</FieldLabel>
            <div className="relative">
              <select id="club-event-category" name="eventCategory" required defaultValue="" className={`${inputBaseClasses} appearance-none pr-10 pl-3.5`}>
                <option value="" disabled>Select category</option>
                {categoryOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-warm-off-white/55" />
            </div>
          </div>
        </div>
        <div>
          <FieldLabel htmlFor="club-event-description" required>Event Description</FieldLabel>
          <textarea id="club-event-description" name="eventDescription" required rows={4} placeholder="Describe event overview, tracks, and schedule..." className="min-h-28 w-full rounded-md border border-pure-white/10 bg-near-black px-3.5 py-2.5 text-sm text-pure-white placeholder:text-warm-off-white/40 focus:border-pure-white/30" />
        </div>
      </div>

      <div className={sectionClasses}>
        <h2 className="text-[15px] font-semibold text-pure-white">2. Schedule &amp; Format</h2>
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <FieldLabel htmlFor="club-event-start-date" required>Start Date</FieldLabel>
            <InputWithLeadingIcon icon={<Calendar aria-hidden="true" className="size-4" />}>
              <input id="club-event-start-date" name="startDate" type="date" required className={`${inputBaseClasses} pr-3.5 pl-10`} />
            </InputWithLeadingIcon>
          </div>
          <div>
            <FieldLabel htmlFor="club-event-end-date" required>End Date</FieldLabel>
            <InputWithLeadingIcon icon={<Calendar aria-hidden="true" className="size-4" />}>
              <input id="club-event-end-date" name="endDate" type="date" required className={`${inputBaseClasses} pr-3.5 pl-10`} />
            </InputWithLeadingIcon>
          </div>
          <div>
            <span id="club-event-format-label" className={labelClasses}>Format<span className="ml-0.5 text-crimson-red">*</span></span>
            <input type="hidden" name="format" value={format} />
            <div role="group" aria-labelledby="club-event-format-label" className="inline-flex h-10 w-full items-center rounded-md border border-pure-white/10 bg-near-black p-0.5">
              {formatOptions.map((option) => {
                const active = format === option;
                return (
                  <button key={option} type="button" aria-pressed={active} onClick={() => setFormat(option)} className={`h-full flex-1 rounded-[6px] px-2 text-sm font-medium transition-colors ${active ? "bg-pure-white/10 text-pure-white" : "text-warm-off-white/65 hover:text-pure-white"}`}>
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <FieldLabel htmlFor="club-event-venue" required>Venue / Location</FieldLabel>
            <input id="club-event-venue" name="venue" type="text" placeholder="Enter venue or meeting URL" className={`${inputBaseClasses} px-3.5`} />
          </div>
          <div>
            <FieldLabel htmlFor="club-event-deadline" required>Registration Deadline</FieldLabel>
            <InputWithLeadingIcon icon={<Calendar aria-hidden="true" className="size-4" />}>
              <input id="club-event-deadline" name="registrationDeadline" type="date" required className={`${inputBaseClasses} pr-3.5 pl-10`} />
            </InputWithLeadingIcon>
          </div>
        </div>
      </div>

      <div className={sectionClasses}>
        <h2 className="text-[15px] font-semibold text-pure-white">3. Registration &amp; Requirements</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <FieldLabel htmlFor="club-event-registration-link" required>Registration Link</FieldLabel>
            <InputWithLeadingIcon icon={<LinkIcon aria-hidden="true" className="size-4" />}>
              <input id="club-event-registration-link" name="registrationLink" type="url" required placeholder="https://..." className={`${inputBaseClasses} pr-3.5 pl-10`} />
            </InputWithLeadingIcon>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="club-event-team-min" required>Min team size</FieldLabel>
              <input id="club-event-team-min" name="teamMinSize" type="number" min={1} required placeholder="1" className={`${inputBaseClasses} px-3.5`} />
            </div>
            <div>
              <FieldLabel htmlFor="club-event-team-max" required>Max team size</FieldLabel>
              <input id="club-event-team-max" name="teamMaxSize" type="number" min={1} required placeholder="4" className={`${inputBaseClasses} px-3.5`} />
            </div>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <FieldLabel htmlFor="club-event-eligibility" required>Eligibility</FieldLabel>
            <input id="club-event-eligibility" name="eligibility" type="text" required placeholder="Who can participate?" className={`${inputBaseClasses} px-3.5`} />
          </div>
          <div>
            <FieldLabel htmlFor="club-event-contact-email" required>Organizer Contact Email</FieldLabel>
            <input id="club-event-contact-email" name="contactEmail" type="email" required placeholder="Enter club contact email" className={`${inputBaseClasses} px-3.5`} />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <FieldLabel htmlFor="club-event-rules">Rules &amp; Guidelines (Optional)</FieldLabel>
            <InputWithLeadingIcon icon={<LinkIcon aria-hidden="true" className="size-4" />}>
              <input id="club-event-rules" name="rulesUrl" type="url" placeholder="https://..." className={`${inputBaseClasses} pr-3.5 pl-10`} />
            </InputWithLeadingIcon>
          </div>
          <div>
            <FieldLabel htmlFor="club-event-max-participants">Max Participants (Optional)</FieldLabel>
            <input id="club-event-max-participants" name="maxParticipants" type="number" min={1} placeholder="Enter limit" className={`${inputBaseClasses} px-3.5`} />
          </div>
        </div>
        <div>
          <span className={labelClasses}>Event Banner (Optional)</span>
          <label htmlFor="club-event-banner" title="Banner uploads are not available yet" className="flex cursor-not-allowed flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-pure-white/20 bg-near-black px-6 py-8 text-center">
            <Upload aria-hidden="true" className="size-5 text-warm-off-white/55" />
            <span className="text-sm text-warm-off-white/65">Drop PNG or JPG banner, or browse files</span>
            <input id="club-event-banner" name="eventBanner" type="file" accept="image/png,image/jpeg" disabled className="sr-only" />
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-4 px-5 py-4 md:px-6">
        {state && !state.ok ? <AuthNotice>{state.message}</AuthNotice> : null}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <ClubButton href="/club/submissions" variant="outline">Cancel</ClubButton>
          <ClubButton type="submit" disabled={isPending}>{isPending ? "Submitting..." : "Submit Event"}</ClubButton>
        </div>
      </div>
    </form>
  );
}
