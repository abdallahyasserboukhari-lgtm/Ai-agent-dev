"use client";

import { useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, Eye, EyeOff } from "lucide-react";

const labelClasses =
  "mb-2 block text-[11px] font-semibold tracking-[0.12em] text-warm-off-white/55 uppercase";

const inputBaseClasses =
  "h-11 w-full rounded-md border bg-near-black px-3.5 text-sm text-warm-off-white placeholder:text-warm-off-white/35 transition-colors";

const inputBorderClasses = "border-pure-white/10 focus:border-pure-white/30";

const invalidClasses = "border-crimson-red focus:border-crimson-red";

const primaryButtonClasses =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-crimson-red px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-crimson-red/85";

export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className={labelClasses}>
      {children}
    </label>
  );
}

type AuthInputProps = Omit<ComponentPropsWithoutRef<"input">, "className"> & {
  invalid?: boolean;
  className?: string;
};

export function AuthInput({
  invalid = false,
  className = "",
  ...props
}: AuthInputProps) {
  return (
    <input
      {...props}
      aria-invalid={props["aria-invalid"] ?? (invalid ? true : undefined)}
      className={`${inputBaseClasses} ${invalid ? invalidClasses : inputBorderClasses} ${className}`}
    />
  );
}

type AuthSelectProps = Omit<ComponentPropsWithoutRef<"select">, "className"> & {
  className?: string;
  children: ReactNode;
};

export function AuthSelect({ className = "", children, ...props }: AuthSelectProps) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${inputBaseClasses} ${inputBorderClasses} appearance-none pr-10 invalid:text-warm-off-white/35 ${className}`}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        strokeWidth={1.5}
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-warm-off-white/55"
      />
    </div>
  );
}

type AuthTextareaProps = Omit<ComponentPropsWithoutRef<"textarea">, "className"> & {
  className?: string;
};

export function AuthTextarea({ className = "", ...props }: AuthTextareaProps) {
  return (
    <textarea
      {...props}
      className={`min-h-28 w-full rounded-md border border-pure-white/10 bg-near-black px-3.5 py-2.5 text-sm text-warm-off-white placeholder:text-warm-off-white/35 transition-colors focus:border-pure-white/30 ${className}`}
    />
  );
}

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
};

export function PasswordField({
  id,
  name,
  label,
  placeholder = "••••••••",
  autoComplete,
  required,
  minLength,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <AuthInput
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          className="pr-11"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          title={visible ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-2.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-warm-off-white/55 transition-colors hover:text-pure-white"
        >
          {visible ? (
            <EyeOff aria-hidden="true" strokeWidth={1.5} className="size-[18px]" />
          ) : (
            <Eye aria-hidden="true" strokeWidth={1.5} className="size-[18px]" />
          )}
        </button>
      </div>
    </div>
  );
}

export function AuthSubmitButton({ children }: { children: ReactNode }) {
  return (
    <button type="submit" className={primaryButtonClasses}>
      {children}
    </button>
  );
}

export function AuthLinkButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={primaryButtonClasses}>
      {children}
    </Link>
  );
}

export function AuthNotice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className="rounded-md border border-crimson-red/25 bg-dark-burgundy/60 px-3.5 py-3 text-center text-sm text-warm-off-white"
    >
      {children}
    </p>
  );
}
