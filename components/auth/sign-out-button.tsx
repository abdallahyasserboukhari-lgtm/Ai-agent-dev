import Link from "next/link";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <button
      type="button"
      className="rounded-md border border-pure-white/10 bg-near-black px-3 text-sm font-medium text-warm-off-white hover:bg-pure-white/10 transition-colors"
    >
      <Link href="/sign-out" aria-label="Sign out">
        <LogOut aria-hidden="true" className="size-4 mr-2" />
        Sign out
      </Link>
    </button>
  );
}
