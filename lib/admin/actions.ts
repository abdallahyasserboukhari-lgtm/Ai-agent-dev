"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

const reviewSchema = z.object({
  requestId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
});

function result(ok: boolean, message: string): { ok: boolean; message: string } | null {
  return { ok, message };
}

function mapReviewError(error: unknown): string {
  const message = typeof error === "object" && error !== null && "message" in error && typeof (error as { message?: unknown }).message === "string"
    ? (error as { message: string }).message.toLowerCase()
    : "";
  if (message.includes("already reviewed")) return "This request has already been reviewed.";
  if (message.includes("not authorized")) return "You are not authorized to perform this action.";
  if (message.includes("not found")) return "Request not found.";
  return "Unable to update the request. Please try again.";
}

export async function reviewStudentRequestAction(_prev: { ok: boolean; message: string } | null, formData: FormData): Promise<{ ok: boolean; message: string } | null> {
  const parsed = reviewSchema.safeParse({
    requestId: formData.get("requestId"),
    decision: formData.get("decision"),
  });
  if (!parsed.success) return result(false, "Invalid review request.");

  // Admin review actions are not connected in this UI-only phase.
  // The request approval workflow will be implemented when Clerk/Supabase are integrated.
  return result(false, "Request review is not connected yet. No action was taken.");
}

export async function reviewClubRequestAction(_prev: { ok: boolean; message: string } | null, formData: FormData): Promise<{ ok: boolean; message: string } | null> {
  const parsed = reviewSchema.safeParse({
    requestId: formData.get("requestId"),
    decision: formData.get("decision"),
  });
  if (!parsed.success) return result(false, "Invalid review request.");

  // Admin review actions are not connected in this UI-only phase.
  return result(false, "Request review is not connected yet. No action was taken.");
}

export async function reviewEventRequestAction(_prev: { ok: boolean; message: string } | null, formData: FormData): Promise<{ ok: boolean; message: string } | null> {
  const parsed = reviewSchema.safeParse({
    requestId: formData.get("requestId"),
    decision: formData.get("decision"),
  });
  if (!parsed.success) return result(false, "Invalid review request.");

  // Admin review actions are not connected in this UI-only phase.
  return result(false, "Request review is not connected yet. No action was taken.");
}
