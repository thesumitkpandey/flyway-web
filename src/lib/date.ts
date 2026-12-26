import {
  addDays,
  differenceInCalendarDays,
  differenceInMinutes,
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

/** Reads durations such as PT3H10M and P1DT1H30M. */
export function durationMinutes(iso?: string): number {
  const match = iso?.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/);
  if (!match) return 0;
  const [days, hours, minutes] = match.slice(1).map((part) => Number(part ?? 0));
  return days * 1440 + hours * 60 + minutes;
}

export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return [hours ? `${hours}h` : "", minutes ? `${minutes}m` : ""]
    .filter(Boolean)
    .join(" ");
}

export function formatShortDate(iso: string): string {
  const parsed = parseISO(iso);
  if (!isValid(parsed)) return "";
  return format(parsed, "EEE, d MMM");
}

/** Calendar days between two local date-times, for "+1" arrival markers. */
export function dayOffset(from: string, to: string): number {
  return differenceInCalendarDays(parseISO(to), parseISO(from));
}

export function minutesBetween(from: string, to: string): number {
  return differenceInMinutes(parseISO(to), parseISO(from));
}
