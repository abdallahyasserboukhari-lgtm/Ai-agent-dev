"use client";

import { useActionState, useState } from "react";
import { Plus, X } from "lucide-react";
import { createTeamAction, joinTeamAction, type StudentActionState } from "@/lib/student/actions";

const initialState: StudentActionState = null;

export function CreateTeamModalForm({ eventId }: { eventId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createTeamAction, initialState);

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-crimson-red px-4 text-sm font-medium text-pure-white transition-colors hover:bg-crimson-red/85"
      >
        {open ? <X aria-hidden="true" className="size-4" /> : <Plus aria-hidden="true" className="size-4" />}
        {open ? "Close" : "Create Team"}
      </button>

      {open ? (
        <form
          action={formAction}
          className="w-full max-w-md rounded-xl border border-pure-white/15 bg-panel p-4 text-left"
        >
          <input type="hidden" name="eventId" value={eventId} />
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-warm-off-white/80">
              Team name
              <input
                name="name"
                required
                minLength={2}
                maxLength={100}
                placeholder="e.g. Atlas Builders"
                className="h-9 rounded-md border border-pure-white/15 bg-canvas px-3 text-sm text-pure-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-warm-off-white/80">
              Looking for (comma-separated)
              <input
                name="lookingFor"
                required
                maxLength={300}
                placeholder="Frontend, Backend, ML"
                className="h-9 rounded-md border border-pure-white/15 bg-canvas px-3 text-sm text-pure-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-warm-off-white/80">
              Max members
              <input
                name="maxMembers"
                type="number"
                required
                min={1}
                max={50}
                defaultValue={4}
                className="h-9 rounded-md border border-pure-white/15 bg-canvas px-3 text-sm text-pure-white"
              />
            </label>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-9 items-center justify-center rounded-md bg-crimson-red px-4 text-sm font-medium text-pure-white transition-colors hover:bg-crimson-red/85 disabled:opacity-50"
            >
              {pending ? "Creating..." : "Save Team"}
            </button>
          </div>
        </form>
      ) : null}

      {state ? (
        <p
          role="status"
          className={`text-xs ${state.ok ? "text-status-upcoming" : "text-crimson-red"}`}
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

export function JoinTeamForm({ eventId, teamId }: { eventId: string; teamId: string }) {
  const [state, formAction, pending] = useActionState(joinTeamAction, initialState);

  return (
    <div className="flex flex-col items-end gap-1">
      <form action={formAction}>
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="teamId" value={teamId} />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-md border border-pure-white/15 bg-panel px-4 text-sm font-medium text-status-upcoming transition-colors hover:border-pure-white/30 hover:bg-pure-white/5 disabled:opacity-50"
        >
          {pending ? "Joining..." : "Join Team"}
        </button>
      </form>
      {state ? (
        <p
          role="status"
          className={`text-xs ${state.ok ? "text-status-upcoming" : "text-crimson-red"}`}
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
