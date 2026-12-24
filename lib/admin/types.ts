export const requestStatuses = ["pending", "approved", "rejected"] as const;

export type RequestStatus = (typeof requestStatuses)[number];

export const statusFilters = ["all", ...requestStatuses] as const;

export type StatusFilter = (typeof statusFilters)[number];

export type RequestCategory = "Student" | "Club" | "Event";

export type StudentRequestRow = {
  id: string;
  studentName: string;
  university: string;
  universityEmail: string;
  skills: string[];
  status: RequestStatus;
  submittedAt: string;
};

export type ClubRequestRow = {
  id: string;
  clubName: string;
  clubInformation: string;
  status: RequestStatus;
  submittedAt: string;
};

export type EventRequestRow = {
  id: string;
  eventTitle: string;
  submittingClub: string;
  status: RequestStatus;
  submittedAt: string;
};

export type RecentRequestRow = {
  id: string;
  request: string;
  category: RequestCategory;
  status: RequestStatus;
  submittedAt: string;
};

export type ReadResult<T> = { state: "unavailable" } | { state: "ok"; rows: T[] };

export type ReadSingleResult<T> =
  | { state: "unavailable" }
  | { state: "not_found" }
  | { state: "ok"; row: T };

export function parseStatusFilter(value: string | string[] | undefined): StatusFilter {
  return typeof value === "string" && (statusFilters as readonly string[]).includes(value)
    ? (value as StatusFilter)
    : "all";
}
