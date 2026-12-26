import {
  addDays,
  format,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";

export function toIsoDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function isoAfter(iso: string, days: number): string {
  const parsed = parseISO(iso);
  const base = isValid(parsed) ? parsed : new Date();
  return toIsoDate(addDays(startOfDay(base), days));
}

export function formatDisplayDate(iso: string): string {
  const parsed = parseISO(iso);
  if (!isValid(parsed)) return "Select date";
  return format(parsed, "d MMM yyyy");
}

export function formatWeekday(iso: string): string {
  const parsed = parseISO(iso);
  if (!isValid(parsed)) return "";
  return format(parsed, "EEEE");
}

export function formatClock(value?: string): string {
  if (!value) return "--:--";
  const time = value.includes("T") ? value.split("T")[1] : value;
  return time.slice(0, 5);
}

export function formatDuration(iso?: string): string {
  if (!iso) return "";
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return iso;
  const hours = match[1] ? `${match[1]}h` : "";
  const minutes = match[2] ? `${match[2]}m` : "";
  return [hours, minutes].filter(Boolean).join(" ") || iso;
}
