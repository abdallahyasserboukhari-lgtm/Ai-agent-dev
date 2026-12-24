import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
};

type Props = {
  searchParams: Promise<{ reset?: string }>;
};

async function SignInContent({ searchParams }: Props) {
  return <SignInForm />;
}

export default function SignInPage({ searchParams }: Props) {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-sm text-warm-off-white/70">Loading…</p>}>
        <SignInContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}