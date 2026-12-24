import Link from "next/link";
import type { ReactNode } from "react";
import { LogoLockup } from "@/components/brand/logo";

type AuthShellProps = {
  children: ReactNode;
  width?: "default" | "wide";
};

export function AuthShell({ children, width = "default" }: AuthShellProps) {
  const widthClass = width === "wide" ? "max-w-[600px]" : "max-w-[420px]";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-near-black px-4 py-10 sm:px-6">
      <div
        className={`w-full ${widthClass} rounded-xl border border-pure-white/10 bg-surface`}
      >
        <div className="flex items-center border-b border-pure-white/10 px-6 py-4 sm:px-8">
          <Link
            href="/"
            aria-label="HackForge home"
            className="inline-flex rounded-md"
          >
            <LogoLockup />
          </Link>
        </div>
        <div className="p-6 sm:p-8">{children}</div>
      </div>
    </main>
  );
}
