import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";

export const metadata: Metadata = {
  title: "Verify email",
};

type Props = {
  searchParams: Promise<{ email?: string; type?: string }>;
};

async function VerifyEmailContent({ searchParams }: Props) {
  return <VerifyEmailForm />;
}

export default function VerifyEmailPage({ searchParams }: Props) {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-sm text-warm-off-white/70">Loading…</p>}>
        <VerifyEmailForm />
      </Suspense>
    </AuthShell>
  );
}