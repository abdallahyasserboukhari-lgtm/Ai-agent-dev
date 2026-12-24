export const submissionStatuses = ["pending", "approved", "rejected"] as const;

export type SubmissionStatus = (typeof submissionStatuses)[number];

export const submissionStatusFilters = ["all", ...submissionStatuses] as const;

export type SubmissionStatusFilter = (typeof submissionStatusFilters)[number];

export type ClubProfile = {
  id: string;
  name: string;
  university: string;
  email: string;
  verified: boolean;
};

export type ClubSubmissionRow = {
  id: string;
  eventTitle: string;
  submittedOn: string;
  category: string;
  eventDates: string;
  status: SubmissionStatus;
};

export type SubmissionCounts = {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
};

export type ClubOverview = {
  profile: ClubProfile;
  counts: SubmissionCounts;
  recentSubmissions: ClubSubmissionRow[];
};

export type ClubSubmissionsFilter = {
  status: SubmissionStatusFilter;
  query: string;
};

export type ClubSubmissionsPageData = {
  rows: ClubSubmissionRow[];
  counts: SubmissionCounts;
};

export type ReadResult<T> = { state: "unavailable" } | { state: "ok"; data: T };
