import type {
  ClubRequestRow,
  EventRequestRow,
  ReadResult,
  RecentRequestRow,
  StatusFilter,
  StudentRequestRow,
} from "@/lib/admin/types";

// Admin request readers are not connected in this UI-only phase.
// The request management workflow will be implemented when Clerk/Supabase are integrated.

const unavailable = { state: "unavailable" } as const;

export async function getStudentRequests(
  status: StatusFilter,
): Promise<ReadResult<StudentRequestRow>> {
  void status;
  return unavailable;
}

export async function getClubRequests(
  status: StatusFilter,
): Promise<ReadResult<ClubRequestRow>> {
  void status;
  return unavailable;
}

export async function getEventRequests(
  status: StatusFilter,
): Promise<ReadResult<EventRequestRow>> {
  void status;
  return unavailable;
}

export async function getRecentRequests(): Promise<ReadResult<RecentRequestRow>> {
  return unavailable;
}
