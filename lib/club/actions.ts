"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

export type ClubActionResult = { ok: boolean; message: string } | null;

const formatMap: Record<string, "in_person" | "online" | "hybrid"> = {
  "In-Person": "in_person",
  Online: "online",
  Hybrid: "hybrid",
};

const eventSchema = z.object({
  eventTitle: z.string().trim().min(2).max(200),
  eventCategory: z.enum(["Coding", "Hackathon", "Design Sprint", "Capture The Flag"]),
  eventDescription: z.string().trim().min(10).max(5000),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  format: z.enum(["In-Person", "Online", "Hybrid"]),
  venue: z.string().trim().max(300).optional().or(z.literal("")),
  registrationDeadline: z.string().min(1),
  registrationLink: z.string().trim().url(),
  teamMinSize: z.coerce.number().int().min(1).max(50),
  teamMaxSize: z.coerce.number().int().min(1).max(50),
  eligibility: z.string().trim().min(2).max(500),
  contactEmail: z.string().trim().email(),
  rulesUrl: z.string().trim().url().optional().or(z.literal("")),
  maxParticipants: z.string().optional(),
}).refine((v) => v.teamMaxSize >= v.teamMinSize, { message: "Team max size must be >= min size.", path: ["teamMaxSize"] });

export async function submitEventAction(_prev: ClubActionResult, formData: FormData): Promise<ClubActionResult> {
  // Event submission is not connected in this UI-only phase.
  // The event submission workflow will be implemented when Clerk/Supabase are integrated.
  return { ok: false, message: "Event submission is not connected yet. No event request was created." };
}
