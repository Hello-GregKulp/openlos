const DAY_IN_MS = 24 * 60 * 60 * 1000;

function endOfUtcDay(date: Date) {
  const next = new Date(date);
  next.setUTCHours(23, 59, 59, 999);
  return next;
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY_IN_MS);
}

export function addMonths(date: Date, months: number) {
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
}

export function addYears(date: Date, years: number) {
  const next = new Date(date);
  next.setUTCFullYear(next.getUTCFullYear() + years);
  return next;
}

export function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function formatDateInput(value: Date) {
  return value.toISOString().slice(0, 10);
}

export function parseDateInput(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const [, year, month, day] = match;
  const parsed = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day), 23, 59, 59, 999),
  );

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== Number(year) ||
    parsed.getUTCMonth() !== Number(month) - 1 ||
    parsed.getUTCDate() !== Number(day)
  ) {
    return null;
  }

  return parsed;
}

export function getRequestExpiresAt(now = new Date()) {
  return addMonths(now, 3);
}

export function getEndorsementExpirationBounds(now = new Date()) {
  return {
    min: endOfUtcDay(addDays(now, 14)),
    defaultValue: endOfUtcDay(addMonths(now, 3)),
    max: endOfUtcDay(addYears(now, 1)),
  };
}

export function getDerivedEndorsementStatus(expiresAt: Date, storedStatus: string) {
  if (storedStatus === "revoked") {
    return "revoked";
  }

  return expiresAt.getTime() < Date.now() ? "expired" : "active";
}

export function getDerivedRequestStatus(expiresAt: Date | null, storedStatus: string) {
  if (storedStatus === "endorsed" || storedStatus === "email_failed") {
    return storedStatus;
  }

  return expiresAt && expiresAt.getTime() < Date.now() ? "expired" : storedStatus;
}
