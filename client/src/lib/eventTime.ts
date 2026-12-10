const TIME_12H_REGEX = /^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/i;
const TIME_24H_REGEX = /^([01]?\d|2[0-3]):([0-5]\d)$/;

export function to24HourTime(raw: string): string {
  const trimmed = raw.trim();
  const match12 = TIME_12H_REGEX.exec(trimmed);
  if (match12) {
    let hour = Number(match12[1]);
    const minute = match12[2];
    const period = match12[3].toUpperCase();
    if (period === "AM" && hour === 12) hour = 0;
    else if (period === "PM" && hour !== 12) hour += 12;
    return `${String(hour).padStart(2, "0")}:${minute}`;
  }

  const match24 = TIME_24H_REGEX.exec(trimmed);
  if (match24) {
    return `${match24[1].padStart(2, "0")}:${match24[2]}`;
  }

  return "";
}

export function to12HourTime(hhmm24: string): string {
  const match = TIME_24H_REGEX.exec(hhmm24.trim());
  if (!match) return "";
  const hour24 = Number(match[1]);
  const minute = match[2];
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
}

export function parseEventTimeRange(raw?: string): { start: string; end: string } {
  if (!raw) return { start: "", end: "" };
  const parts = raw
    .trim()
    .split(/\s*(?:-|–|\bto\b)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 1) {
    return { start: to24HourTime(parts[0]), end: "" };
  }
  if (parts.length === 2) {
    return { start: to24HourTime(parts[0]), end: to24HourTime(parts[1]) };
  }
  return { start: "", end: "" };
}

export function formatEventTimeRange(start24: string, end24: string): string {
  const startLabel = to12HourTime(start24);
  const endLabel = to12HourTime(end24);
  if (startLabel && endLabel) return `${startLabel} - ${endLabel}`;
  if (startLabel) return startLabel;
  return "";
}
