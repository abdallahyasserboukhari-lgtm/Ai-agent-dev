import type {
  ActiveTeamSummary,
  DetailReadResult,
  EventFormat,
  EventWorkspace,
  EventWorkspaceEvent,
  EventWorkspaceTeamRow,
  ReadResult,
  RegisteredEventRow,
  StudentOverview,
  StudentProfile,
  StudentShellData,
  TeamMemberRow,
  TeamSpace,
} from "@/lib/student/types";

const unavailable = { state: "unavailable" } as const;
const notFound = { state: "not_found" } as const;

export async function getStudentShellData(): Promise<ReadResult<StudentShellData>> {
  return unavailable;
}

export async function getStudentOverview(): Promise<ReadResult<StudentOverview>> {
  return unavailable;
}

export async function getStudentEvents(
  filter: { query?: string; status?: string },
): Promise<ReadResult<RegisteredEventRow[]>> {
  return unavailable;
}

export async function getEventWorkspace(
  eventId: string,
): Promise<DetailReadResult<EventWorkspace>> {
  return unavailable;
}

export async function getActiveEventWorkspace(): Promise<DetailReadResult<EventWorkspace>> {
  return unavailable;
}

export async function getTeamSpace(teamId: string): Promise<DetailReadResult<TeamSpace>> {
  return unavailable;
}

export async function getActiveTeamSpace(): Promise<DetailReadResult<TeamSpace>> {
  return unavailable;
}
