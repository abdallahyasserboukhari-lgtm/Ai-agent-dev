import type { Metadata } from "next";
import { Clock } from "lucide-react";
import { AuthLinkButton } from "@/components/auth/auth-controls";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Application pending",
};

export default function ApplicationPendingPage() {
  return (
    <AuthShell>
      <div className="flex flex-col items-center text-center">
        <span
          aria-hidden="true"
          className="mb-5 inline-flex size-14 items-center justify-center rounded-full border border-crimson-red/30 bg-dark-burgundy text-crimson-red"
        >
          <Clock strokeWidth={1.5} className="size-6" />
        </span>

        <h1 className="text-[28px] font-bold tracking-tight text-warm-off-white sm:text-[30px]">
          Application Pending Review
        </h1>
        <p className="mt-2 text-sm text-warm-off-white/60">
          Your registration will be reviewed by an administrator once
          submissions are connected.
        </p>

        <div className="mt-6 w-full rounded-md border border-pure-white/10 bg-near-black p-4 text-left">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-status-ongoing uppercase">
            PENDING ADMIN REVIEW
          </p>
          <p className="mt-2 text-sm leading-6 text-warm-off-white/65">
            In the connected flow, student and club registrations remain pending
            until an administrator reviews the submitted information.
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-warm-off-white/45">
          UI preview state — registration is not connected yet.
        </p>

        <AuthLinkButton href="/sign-in">Return to Sign In</AuthLinkButton>
      </div>
    </AuthShell>
  );
}