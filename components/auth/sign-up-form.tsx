"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Upload, UserRound, UsersRound } from "lucide-react";
import {
  AuthInput,
  AuthNotice,
  AuthSubmitButton,
  AuthSelect,
  AuthTextarea,
  FieldLabel,
  PasswordField,
} from "@/components/auth/auth-controls";

type AccountType = "student" | "club";

const academicYearOptions = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Graduate",
] as const;

const sectionHeadingClasses =
  "text-[11px] font-semibold tracking-[0.12em] text-warm-off-white/55 uppercase";
const sectionGridClasses = "mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2";

function SignUpSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col">
      <h2 id={id} className={sectionHeadingClasses}>
        {title}
      </h2>
      <div className={sectionGridClasses}>{children}</div>
    </section>
  );
}

function StudentFields() {
  return (
    <>
      <SignUpSection id="sign-up-personal-heading" title="Personal Information">
        <div>
          <FieldLabel htmlFor="sign-up-full-name">Full Name</FieldLabel>
          <AuthInput
            id="sign-up-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            placeholder="Alex Morgan"
          />
        </div>
        <div>
          <FieldLabel htmlFor="sign-up-personal-email">Personal Email</FieldLabel>
          <AuthInput
            id="sign-up-personal-email"
            name="personalEmail"
            type="email"
            autoComplete="email"
            required
            placeholder="alex.morgan@gmail.com"
          />
        </div>
        <PasswordField
          id="sign-up-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          required
          minLength={8}
        />
        <PasswordField
          id="sign-up-confirm-password"
          name="confirmPassword"
          label="Confirm Password"
          autoComplete="new-password"
          required
          minLength={8}
        />
      </SignUpSection>

      <SignUpSection id="sign-up-university-heading" title="University Information">
        <div>
          <FieldLabel htmlFor="sign-up-university-name">University Name</FieldLabel>
          <AuthInput
            id="sign-up-university-name"
            name="universityName"
            type="text"
            autoComplete="organization"
            required
            placeholder="University of Technology"
          />
        </div>
        <div>
          <FieldLabel htmlFor="sign-up-university-email">University Email</FieldLabel>
          <AuthInput
            id="sign-up-university-email"
            name="universityEmail"
            type="email"
            autoComplete="email"
            required
            placeholder="amorgan@tech.edu"
          />
        </div>
        <div>
          <FieldLabel htmlFor="sign-up-field-of-study">Field of Study</FieldLabel>
          <AuthInput
            id="sign-up-field-of-study"
            name="fieldOfStudy"
            type="text"
            required
            placeholder="Computer Science"
          />
        </div>
        <div>
          <FieldLabel htmlFor="sign-up-academic-year">Academic Year</FieldLabel>
          <AuthSelect
            id="sign-up-academic-year"
            name="academicYear"
            required
            defaultValue=""
          >
            <option value="" disabled>
              Select year
            </option>
            {academicYearOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </AuthSelect>
        </div>
      </SignUpSection>

      <SignUpSection id="sign-up-additional-heading" title="Additional Information">
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="sign-up-technical-skills">Technical Skills</FieldLabel>
          <AuthInput
            id="sign-up-technical-skills"
            name="technicalSkills"
            type="text"
            required
            placeholder="React, Python, UI Design"
            aria-describedby="sign-up-technical-skills-help"
          />
          <p
            id="sign-up-technical-skills-help"
            className="mt-1.5 text-xs text-warm-off-white/45"
          >
            Separate skills with commas
          </p>
        </div>
      </SignUpSection>
    </>
  );
}

function ClubFields() {
  return (
    <>
      <SignUpSection id="sign-up-club-heading" title="Club Information">
        <div>
          <FieldLabel htmlFor="sign-up-club-name">Club Name</FieldLabel>
          <AuthInput
            id="sign-up-club-name"
            name="clubName"
            type="text"
            autoComplete="organization"
            required
            placeholder="ACM Student Chapter"
          />
        </div>
        <div>
          <FieldLabel htmlFor="sign-up-club-university">University Name</FieldLabel>
          <AuthInput
            id="sign-up-club-university"
            name="universityName"
            type="text"
            autoComplete="organization"
            required
            placeholder="University of Technology"
          />
        </div>
        <div>
          <FieldLabel htmlFor="sign-up-club-description">
            Club Description
          </FieldLabel>
          <AuthTextarea
            id="sign-up-club-description"
            name="clubDescription"
            required
            rows={4}
            placeholder="Official student chapter fostering hackathons and developer events."
          />
        </div>
        <div className="flex min-w-0 flex-col">
          <FieldLabel htmlFor="sign-up-club-logo">Club Logo (Optional)</FieldLabel>
          <label
            htmlFor="sign-up-club-logo"
            title="Logo upload is not available yet"
            className="flex min-h-28 flex-1 cursor-not-allowed flex-col items-center justify-center gap-2 rounded-md border border-dashed border-pure-white/15 bg-near-black px-4 py-4 text-center"
          >
            <Upload
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-5 text-warm-off-white/45"
            />
            <span className="text-sm text-warm-off-white/60">Upload club logo</span>
            <input
              id="sign-up-club-logo"
              name="clubLogo"
              type="file"
              accept="image/png,image/jpeg"
              disabled
              className="sr-only"
            />
          </label>
        </div>
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="sign-up-club-website">
            Website or Social Link (Optional)
          </FieldLabel>
          <AuthInput
            id="sign-up-club-website"
            name="clubWebsite"
            type="url"
            placeholder="https://acm.tech.edu"
          />
        </div>
      </SignUpSection>

      <SignUpSection id="sign-up-representative-heading" title="Representative Information">
        <div>
          <FieldLabel htmlFor="sign-up-representative-name">
            Representative Full Name
          </FieldLabel>
          <AuthInput
            id="sign-up-representative-name"
            name="representativeFullName"
            type="text"
            autoComplete="name"
            required
            placeholder="Jordan Chen"
          />
        </div>
        <div>
          <FieldLabel htmlFor="sign-up-representative-email">
            Representative Email
          </FieldLabel>
          <AuthInput
            id="sign-up-representative-email"
            name="representativeEmail"
            type="email"
            autoComplete="email"
            required
            placeholder="jchen@tech.edu"
          />
        </div>
        <PasswordField
          id="sign-up-club-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          required
          minLength={8}
        />
        <PasswordField
          id="sign-up-club-confirm-password"
          name="confirmPassword"
          label="Confirm Password"
          autoComplete="new-password"
          required
          minLength={8}
        />
      </SignUpSection>
    </>
  );
}

const accountTypeButtonBaseClasses =
  "inline-flex h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors";

export function SignUpForm() {
  const [accountType, setAccountType] = useState<AccountType>("student");
  const [notice, setNotice] = useState<string | null>(null);

  function selectAccountType(type: AccountType) {
    setAccountType(type);
    setNotice(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Registration is not connected yet. No account was created.");
  }

  return (
    <>
      <div className="text-center">
        <h1 className="text-[28px] font-bold tracking-tight text-warm-off-white sm:text-[30px]">
          Create an account
        </h1>
        <p className="mt-2 text-sm text-warm-off-white/60">
          Join HackForge as a student or club.
        </p>
      </div>

      <div
        role="group"
        aria-label="Account type"
        className="mt-6 grid grid-cols-2 gap-3"
      >
        <button
          type="button"
          aria-pressed={accountType === "student"}
          onClick={() => selectAccountType("student")}
          className={`${accountTypeButtonBaseClasses} ${
            accountType === "student"
              ? "border-crimson-red bg-dark-burgundy text-crimson-red"
              : "border-pure-white/10 bg-near-black text-warm-off-white/70 hover:border-pure-white/20 hover:text-warm-off-white"
          }`}
        >
          <UserRound aria-hidden="true" strokeWidth={1.5} className="size-4" />
          Student
        </button>
        <button
          type="button"
          aria-pressed={accountType === "club"}
          onClick={() => selectAccountType("club")}
          className={`${accountTypeButtonBaseClasses} ${
            accountType === "club"
              ? "border-crimson-red bg-dark-burgundy text-crimson-red"
              : "border-pure-white/10 bg-near-black text-warm-off-white/70 hover:border-pure-white/20 hover:text-warm-off-white"
          }`}
        >
          <UsersRound aria-hidden="true" strokeWidth={1.5} className="size-4" />
          Club
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-6">
        {accountType === "student" ? <StudentFields /> : <ClubFields />}

        <div className="flex flex-col gap-4">
          <AuthSubmitButton>
            {accountType === "student"
              ? "Create Student Account"
              : "Create Club Account"}
          </AuthSubmitButton>
          {notice ? <AuthNotice>{notice}</AuthNotice> : null}
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-warm-off-white/60">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-crimson-red transition-colors hover:text-status-upcoming"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
