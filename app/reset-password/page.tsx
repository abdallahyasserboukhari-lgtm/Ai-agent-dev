import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { createSupabaseAuthClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Reset password",
};

async function ResetPasswordContent() {
  const supabase = await createSupabaseAuthClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) {
    redirect("/forgot-password?error=reset_session_required");
  }
  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-sm text-warm-off-white/70">Loading…</p>}>
        <ResetPasswordContent />
      </Suspense>
    </AuthShell>
  );
}
