"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AuthInput,
  AuthNotice,
  AuthSubmitButton,
  FieldLabel,
  PasswordField,
} from "@/components/auth/auth-controls";

export function SignInForm() {
  const [notice, setNotice] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Sign in is not connected yet. No session was created.");
  }

  return (
    <>
      <div className="text-center">
        <h1 className="text-[28px] font-bold tracking-tight text-warm-off-white sm:text-[30px]">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-warm-off-white/60">
          Sign in to your HackForge account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        <div>
          <FieldLabel htmlFor="sign-in-email">Email Address</FieldLabel>
          <AuthInput
            id="sign-in-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="student@university.edu"
          />
        </div>

        <PasswordField
          id="sign-in-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          required
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-warm-off-white/70">
            <input
              type="checkbox"
              name="remember"
              className="size-4 accent-crimson-red"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-crimson-red transition-colors hover:text-status-upcoming"
          >
            Forgot password?
          </Link>
        </div>

        <AuthSubmitButton>Sign In</AuthSubmitButton>
        {notice ? (
          <AuthNotice>{notice}</AuthNotice>
        ) : null}
      </form>

      <p className="mt-6 text-center text-sm text-warm-off-white/60">
        Dont have an account?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-crimson-red transition-colors hover:text-status-upcoming"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
