import type {
  ClubOverview,
  ClubProfile,
  ClubSubmissionsFilter,
  ClubSubmissionsPageData,
  ReadResult,
} from "@/lib/club/types";

const unavailable = { state: "unavailable" } as const;

export async function getClubShellData(): Promise<ReadResult<ClubProfile>> {
  return unavailable;
}

export async function getClubOverview(): Promise<ReadResult<ClubOverview>> {
  // Counts must be derived from all of the club's submissions, not only the
  // recent rows shown in the table.
  return unavailable;
}

export async function getClubSubmissions(
  filter: ClubSubmissionsFilter,
): Promise<ReadResult<ClubSubmissionsPageData>> {
  // Counts come from all of the club's submissions; rows reflect the filter.
  void filter;
  return unavailable;
}
