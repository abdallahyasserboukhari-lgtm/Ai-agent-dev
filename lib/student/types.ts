export const eventParticipationStatuses = ["upcoming", "ongoing", "completed"] as const;

export type EventParticipationStatus = (typeof eventParticipationStatuses)[number];

export const eventStatusFilters = ["all", ...eventParticipationStatuses] as const;

export type EventStatusFilter = (typeof eventStatusFilters)[number];

export const eventFormats = ["in-person", "online", "hybrid"] as const;

export type EventFormat = (typeof eventFormats)[number];

export type StudentProfile = {
  id: string;
  fullName: string;
  email: string;
  university: string;
};

export type RegisteredEventRow = {
  id: string;
  title: string;
  dateRange: string;
  status: EventParticipationStatus;
  organizer: string;
  format: EventFormat;
};

export type ActiveTeamSummary = {
  id: string;
  name: string;
  eventId: string;
  eventTitle: string;
  memberCount: number;
  maxMembers: number;
};

export type StudentOverview = {
  profile: StudentProfile;
  registeredEvents: RegisteredEventRow[];
  activeTeam: ActiveTeamSummary | null;
};

export type StudentEventsFilter = {
  status: EventStatusFilter;
  query: string;
};

export type EventWorkspaceEvent = {
  id: string;
  title: string;
  clubName: string;
  dateRange: string;
  format: EventFormat;
  location: string;
  status: EventParticipationStatus;
  description: string;
};

export type EventWorkspaceTeamRow = {
  id: string;
  name: string;
  lookingFor: string[];
  memberCount: number;
  maxMembers: number;
};

export type EventWorkspace = {
  event: EventWorkspaceEvent;
  teams: EventWorkspaceTeamRow[];
};

export type TeamMemberRole = "lead" | "member";

export type TeamMemberStatus = "joined";

export type TeamMemberRow = {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
  status: TeamMemberStatus;
};

export type TeamSpaceTeam = {
  id: string;
  name: string;
  memberCount: number;
  maxMembers: number;
  eventId: string;
  eventTitle: string;
  dateRange: string;
  format: EventFormat;
  status: EventParticipationStatus;
};

export type TeamSpace = {
  team: TeamSpaceTeam;
  members: TeamMemberRow[];
};

export type StudentShellData = {
  profile: StudentProfile;
};

export type ReadResult<T> = { state: "unavailable" } | { state: "ok"; data: T };

export type DetailReadResult<T> = ReadResult<T> | { state: "not_found" };

export function parseEventStatusFilter(
  value: string | string[] | undefined,
): EventStatusFilter {
  return typeof value === "string" && (eventStatusFilters as readonly string[]).includes(value)
    ? (value as EventStatusFilter)
    : "all";
}

export function parseEventSearchQuery(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim().slice(0, 80) : "";
}
