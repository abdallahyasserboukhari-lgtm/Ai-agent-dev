import type { EventFormat } from "@/lib/student/types";

const formatLabels: Record<EventFormat, string> = {
  "in-person": "In-Person",
  online: "Online",
  hybrid: "Hybrid",
};

export function formatEventFormat(format: EventFormat): string {
  return formatLabels[format];
}
