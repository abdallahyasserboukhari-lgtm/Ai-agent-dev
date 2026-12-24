"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

export type StudentActionState = { ok: boolean; message: string } | null;

const uuidSchema = z.string().uuid();

const createTeamSchema = z.object({
  eventId: uuidSchema,
  name: z.string().trim().min(2, "Team name must be at least 2 characters.").max(100),
  lookingFor: z
    .string()
    .trim()
    .min(1, "Enter at least one role or skill.")
    .max(300),
  maxMembers: z.coerce.number().int().min(1).max(50),
});

const joinTeamSchema = z.object({
  eventId: uuidSchema,
  teamId: uuidSchema,
});

function mapTeamError(error: unknown, fallback: string): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String((error as { message?: unknown }).message ?? "").toLowerCase()
      : "";

  if (code === "23505") {
    return "You are already a member of this team.";
  }
  if (message.includes("already in a team") || message.includes("one team per event")) {
    return "You are already on a team for this event.";
  }
  if (message.includes("registered for the event") || message.includes("same event")) {
    return "You must be registered for this event.";
  }
  if (message.includes("not open for new members")) {
    return "This team is not open for new members.";
  }
  if (message.includes("maximum number of members")) {
    return "This team has reached its maximum member capacity.";
  }
  if (message.includes("team size range") || message.includes("capacity")) {
    return "Team size must fit within the event's allowed team size.";
  }
  if (message.includes("approved and published")) {
    return "This event is not available for teams.";
  }
  return fallback;
}

function revalidateEventPaths(eventId: string) {
  revalidatePath("/student");
  revalidatePath("/student/events");
  revalidatePath(`/student/events/${eventId}`);
  revalidatePath("/student/event-workspace");
  revalidatePath("/student/team-space");
}

export async function createTeamAction(
  _prevState: StudentActionState,
  formData: FormData,
): Promise<StudentActionState> {
  // Team creation is not connected in this UI-only phase.
  // The team management workflow will be implemented when Clerk/Supabase are integrated.
  return { ok: false, message: "Team creation is not connected yet. No team was created." };
}

export async function joinTeamAction(
  _prevState: StudentActionState,
  formData: FormData,
): Promise<StudentActionState> {
  // Team joining is not connected in this UI-only phase.
  return { ok: false, message: "Team joining is not connected yet. No membership was created." };
}
