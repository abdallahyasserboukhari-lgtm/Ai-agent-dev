"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import {
  AuthInput,
  AuthNotice,
  AuthSubmitButton,
  FieldLabel,
} from "@/components/auth/auth-controls";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid university email address");
      setNotice(null);
      return;
    }

    setError(null);
    setNotice("Password reset is not connected yet. No email was sent.");
  }

  return (
    <>
      <div className="text-center">
        <h1 className="text-[28px] font-bold tracking-tight text-warm-off-white sm:text-[30px]">
          Forgot password?
        </h1>
        <p className="mt-2 text-sm text-warm-off-white/60">
          Enter your email address to receive a password reset link.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 flex flex-col gap-5"
      >
        <div>
          <FieldLabel htmlFor="forgot-password-email">Email Address</FieldLabel>
          <div className="relative">
            <AuthInput
              id="forgot-password-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Enter your registered university email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(null);
              }}
              invalid={Boolean(error)}
              aria-describedby={
                error ? "forgot-password-email-error" : undefined
              }
              className={error ? "pr-11" : undefined}
            />
            {error ? (
              <AlertCircle
                aria-hidden="true"
                strokeWidth={1.5}
                className="pointer-events-none absolute top-1/2 right-3.5 size-[18px] -translate-y-1/2 text-crimson-red"
              />
            ) : null}
          </div>
          {error ? (
            <p
              id="forgot-password-email-error"
              role="alert"
              className="mt-2 text-sm text-crimson-red"
            >
              {error}
            </p>
          ) : null}
        </div>

        <AuthSubmitButton>Send Reset Link</AuthSubmitButton>
        {notice ? <AuthNotice>{notice}</AuthNotice> : null}
      </form>

      <div className="mt-6 flex justify-center">
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-warm-off-white/65 transition-colors hover:text-pure-white"
        >
          <ArrowLeft
            aria-hidden="true"
            strokeWidth={1.5}
            className="size-4"
          />
          Back to Sign in
        </Link>
      </div>
    </>
  );
}
