const RELATIVE_FORMAT = new Intl.RelativeTimeFormat('ru', { numeric: 'auto' });
const ABSOLUTE_FORMAT = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' });

/** Deterministic given `now` — defaults to the real clock only at call time. */
export function formatLastActivity(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  const diffMs = then - now.getTime();
  const diffMinutes = Math.round(diffMs / 60_000);
  const diffHours = Math.round(diffMs / 3_600_000);
  const diffDays = Math.round(diffMs / 86_400_000);

  if (Math.abs(diffMinutes) < 60) return RELATIVE_FORMAT.format(diffMinutes, 'minute');
  if (Math.abs(diffHours) < 24) return RELATIVE_FORMAT.format(diffHours, 'hour');
  if (Math.abs(diffDays) < 14) return RELATIVE_FORMAT.format(diffDays, 'day');
  return ABSOLUTE_FORMAT.format(then);
}
