"use client";

import { useActionState } from "react";
import { AuthNotice } from "@/components/auth/auth-controls";

type ReviewActionState = { ok: boolean; message: string } | null;

type Action = (_prev: ReviewActionState, formData: FormData) => Promise<ReviewActionState>;

export function RequestReviewActions({
  requestId,
  status,
  action,
}: {
  requestId: string;
  status: "pending" | "approved" | "rejected";
  action: Action;
}) {
  const [state, formAction, isPending] = useActionState(action, null);

  if (status !== "pending") {
    return (
      <div className="rounded-md border border-pure-white/10 bg-near-black p-4">
        <p className="text-sm text-warm-off-white/70">
          This request has already been reviewed. No further changes are allowed.
        </p>
        {state ? <div className="mt-3"><AuthNotice>{state.message}</AuthNotice></div> : null}
      </div>
    );
  }

  return (
    <div className="rounded-md border border-pure-white/10 bg-near-black p-4">
      <p className="text-sm font-medium text-warm-off-white">Review decision</p>
      <p className="mt-1 text-sm text-warm-off-white/60">Approve or reject this request. This action is final.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <form action={formAction}>
          <input type="hidden" name="requestId" value={requestId} />
          <input type="hidden" name="decision" value="approved" />
          <button type="submit" disabled={isPending} className="rounded-md bg-crimson-red px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-crimson-red/85 disabled:cursor-not-allowed disabled:opacity-60">
            {isPending ? "Saving..." : "Approve"}
          </button>
        </form>
        <form action={formAction}>
          <input type="hidden" name="requestId" value={requestId} />
          <input type="hidden" name="decision" value="rejected" />
          <button type="submit" disabled={isPending} className="rounded-md border border-pure-white/15 bg-transparent px-4 py-2 text-sm font-semibold text-warm-off-white transition-colors hover:bg-pure-white/5 disabled:cursor-not-allowed disabled:opacity-60">
            {isPending ? "Saving..." : "Reject"}
          </button>
        </form>
      </div>
      {state ? <div className="mt-3"><AuthNotice>{state.message}</AuthNotice></div> : null}
    </div>
  );
}
