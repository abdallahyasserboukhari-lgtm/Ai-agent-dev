import type { EventParticipationStatus } from "@/lib/student/types";

const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const isoDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

export function formatSubmittedAt(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(isoDate));
}

export function formatCalendarDate(isoDate: string): string {
  const match = isoDatePattern.exec(isoDate);
  if (!match) return isoDate;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);

  if (monthIndex < 0 || monthIndex >= monthNames.length || day < 1 || day > 31) {
    return isoDate;
  }

  return `${String(day).padStart(2, "0")} ${monthNames[monthIndex]} ${year}`;
}

export function formatDateRange(startDate: string, endDate: string): string {
  const start = formatCalendarDate(startDate);
  if (startDate === endDate) return start;

  return `${start} – ${formatCalendarDate(endDate)}`;
}

export function getCurrentIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getEventParticipationStatus(
  startDate: string,
  endDate: string,
  today: string = getCurrentIsoDate(),
): EventParticipationStatus {
  if (today < startDate) return "upcoming";
  if (today > endDate) return "completed";
  return "ongoing";
}
