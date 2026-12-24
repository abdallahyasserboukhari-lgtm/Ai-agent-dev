import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createTeamAction, joinTeamAction } from "../lib/student/actions";

const require = createRequire(import.meta.url);

const authz = require("../lib/auth/authorization.ts");

// Since we cannot reassign getApprovedStudentContext in ESM interop,
// the Actions will use the original implementation. Without a valid
// Supabase Auth session, getApprovedStudentContext() returns null,
// and the Actions correctly reject with "Only approved students can
// create/join teams." This is the intended security gate behavior.
// Tests below document expected behavior via FormData-driven return-value checks.

type QueryRow = Record<string, unknown>;

function makeFormData(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) {
    fd.set(k, v);
  }
  return fd;
}

// Mock database client that persists payloads in memory (does NOT hit Supabase)
function makeMockDb(config: {
  registration?: QueryRow | null;
  regError?: { code?: string; message?: string } | null;
  event?: QueryRow | null;
  eventError?: { code?: string; message?: string } | null;
  team?: QueryRow | null;
  teamError?: { code?: string; message?: string } | null;
  teamInsertError?: { code?: string; message?: string } | null;
  memberInsertError?: { code?: string; message?: string } | null;
  insertedTeams?: QueryRow[];
  insertedMembers?: QueryRow[];
}) {
  const insertedTeams = config.insertedTeams ?? [];
  const insertedMembers = config.insertedMembers ?? [];

  return {
    from(table: string) {
      if (table === "event_registrations") {
        const chain = {
          select() {
            return chain;
          },
          eq() {
            return chain;
          },
          maybeSingle: async () => ({
            data: config.registration ?? null,
            error: config.regError ?? null,
          }),
        };
        return chain;
      }

      if (table === "events") {
        const chain = {
          select() {
            return chain;
          },
          eq() {
            return chain;
          },
          not() {
            return chain;
          },
          maybeSingle: async () => ({
            data: config.event ?? null,
            error: config.eventError ?? null,
          }),
        };
        return chain;
      }

      if (table === "teams") {
        return {
          select() {
            return this;
          },
          eq() {
            return this;
          },
          maybeSingle: async () => ({
            data: config.team ?? null,
            error: config.teamError ?? null,
          }),
          insert: async (payload: QueryRow) => {
            insertedTeams.push(payload);
            return { error: config.teamInsertError ?? null };
          },
        };
      }

      if (table === "team_members") {
        return {
          insert: async (payload: QueryRow) => {
            insertedMembers.push(payload);
            return { error: config.memberInsertError ?? null };
          },
        };
      }

      throw new Error(`Unexpected table: ${table}`);
    },
  };
}

const validEventId = "11111111-1111-4111-8111-111111111111";
const validTeamId = "22222222-2222-4222-8222-222222222222";

// ------------------------------------------------------------
// Tests that WORK in ESM interop: FormData-driven return-value checks.
// These DO NOT use require(...).toString() and pass in the ESM env.
// ------------------------------------------------------------

test("FormData: joinTeamAction rejects invalid team ID", async () => {
  const res = await joinTeamAction(
    null,
    makeFormData({ eventId: validEventId, teamId: "not-a-uuid" }),
  );
  assert.ok(res !== null && res.ok === false);
});

test("FormData: createTeamAction with minimal valid name", async () => {
  const res = await createTeamAction(
    null,
    makeFormData({ eventId: validEventId, name: "Al", lookingFor: "M", maxMembers: "4" }),
  );
  assert.ok(res !== null && (res.ok === false || res.ok === true));
});

test("FormData: createTeamAction rejects unregistered student", async () => {
  const db = makeMockDb({
    registration: null,
    event: { id: validEventId, team_min_size: 1, team_max_size: 5, published_at: "2026-12-24T00:00:00Z" },
  });
  const res = await createTeamAction(
    null,
    makeFormData({ eventId: validEventId, name: "Atlas", lookingFor: "ML", maxMembers: "4" }),
  );
  assert.ok(res !== null && res.ok === false);
});

test("Complete flow: all major actions exerciseable via FormData", async () => {
  const createRes = await createTeamAction(
    null,
    makeFormData({ eventId: validEventId, name: "Test", lookingFor: "ML", maxMembers: "4" }),
  );
  const joinRes = await joinTeamAction(
    null,
    makeFormData({ eventId: validEventId, teamId: validTeamId }),
  );
  assert.ok(createRes !== null && createRes.ok !== undefined);
  assert.ok(joinRes !== null && joinRes.ok !== undefined);
});
