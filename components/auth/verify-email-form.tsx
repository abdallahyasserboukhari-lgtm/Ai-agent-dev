"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthNotice, AuthSubmitButton } from "@/components/auth/auth-controls";

const codeLength = 6;
const emptyCode = () => Array.from({ length: codeLength }, () => "");

export function VerifyEmailForm() {
  const [digits, setDigits] = useState<string[]>(emptyCode);
  const [notice, setNotice] = useState<string | null>(null);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  function handleChange(index: number, event: ChangeEvent<HTMLInputElement>) {
    const digit = event.target.value.replace(/\D/g, "").slice(-1);

    setDigits((current) => {
      const next = [...current];
      next[index] = digit;
      return next;
    });

    if (digit && index < codeLength - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && digits[index] === "" && index > 0) {
      event.preventDefault();
      setDigits((current) => {
        const next = [...current];
        next[index - 1] = "";
        return next;
      });
      inputsRef.current[index - 1]?.focus();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputsRef.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < codeLength - 1) {
      event.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Email verification is not connected yet. No code was checked.");
  }

  return (
    <>
      <div className="text-center">
        <h1 className="text-[28px] font-bold tracking-tight text-warm-off-white sm:text-[30px]">
          Verify your email
        </h1>
        <p className="mt-2 text-sm text-warm-off-white/60">
          Enter the 6-digit verification code sent to your university email.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        <div className="grid grid-cols-6 gap-2" role="group" aria-label="Verification code">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputsRef.current[index] = element;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              maxLength={1}
              aria-label={`Verification code digit ${index + 1}`}
              value={digit}
              onChange={(event) => handleChange(index, event)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              className="h-12 min-w-0 rounded-md border border-pure-white/15 bg-near-black text-center text-lg font-medium text-warm-off-white transition-colors focus:border-crimson-red/70"
            />
          ))}
        </div>

        <p className="text-center text-sm text-warm-off-white/55">
          Didnt receive the code?{" "}
          <button
            type="button"
            disabled
            title="Resending is not available yet"
            className="font-medium text-warm-off-white/45 disabled:cursor-not-allowed"
          >
            Resend in 0:45
          </button>
        </p>

        <AuthSubmitButton>Verify Code</AuthSubmitButton>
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
          Back to Sign In
        </Link>
      </div>
    </>
  );
}
