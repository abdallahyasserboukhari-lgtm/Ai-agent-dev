import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/lib/supabase/database.types";

function getSupabaseUrl(): string {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  if (!rawUrl) {
    throw new Error("SUPABASE_URL must be set.");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new Error("SUPABASE_URL is invalid.");
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error("SUPABASE_URL must use http or https.");
  }

  return rawUrl.replace(/\/+$/, "");
}

function getPublishableKey(): string {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!key) {
    throw new Error("SUPABASE_PUBLISHABLE_KEY must be set.");
  }
  return key;
}

function getSecretKey(): string {
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error("SUPABASE_SECRET_KEY must be set.");
  }
  return key;
}

/**
 * Server-side Supabase SSR auth client.
 *
 * Uses the publishable key and cookie adapter to read/refresh Supabase Auth
 * sessions. Use only for auth operations (getClaims, signIn/signUp/signOut,
 * OTP verification, password recovery). Do NOT use this client for application
 * table reads/writes because RLS is enabled with zero policies.
 */
export async function createSupabaseAuthClient() {
  const cookieStore = await cookies();
  const persistence = cookieStore.get("hf-session-persistence")?.value;

  return createServerClient(getSupabaseUrl(), getPublishableKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            const nextOptions = { ...(options ?? {}) };
            // "Remember me" unchecked => session cookies (no persistent maxAge/expires).
            // Never turn cookie deletions into persistent cookies.
            const isDeletion = nextOptions.maxAge === 0;
            if (!isDeletion && persistence !== "persistent") {
              delete nextOptions.maxAge;
              delete nextOptions.expires;
            }
            cookieStore.set(name, value, nextOptions);
          });
        } catch {
          // setAll can be called from a Server Component where cookies are
          // read-only. Session refresh is handled by proxy.ts.
        }
      },
    },
  });
}

export type ServiceRoleClient = SupabaseClient<Database>;
// Compatibility alias for existing server-side data readers.
export type ServerSupabaseClient = ServiceRoleClient;

/**
 * Server-only Supabase service-role client for application database access.
 *
 * Uses SUPABASE_SECRET_KEY and bypasses RLS. Every caller must verify the
 * actor and authorize/scoped every query on the server before returning data.
 * Never expose this client or key to browser code.
 */
export function getServiceRoleClient(): ServiceRoleClient {
  return createClient<Database>(getSupabaseUrl(), getSecretKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

// Log data access errors safely. Never log secrets, tokens, emails, names, skills, or full rows.
export function logDataAccessError(context: string, error: unknown): void {
  let code: string | undefined;
  let message: string | undefined;

  if (typeof error === "object" && error !== null) {
    const record = error as { code?: unknown; message?: unknown };
    if (typeof record.code === "string") code = record.code;
    if (typeof record.message === "string") message = record.message.slice(0, 300);
  } else if (typeof error === "string") {
    message = error.slice(0, 300);
  }

  console.error(`[hackforge:data] ${context}`, { code, message });
}
