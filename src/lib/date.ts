const formatter = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "01 Aug 2026"; CSS uppercases it to "01 AUG 2026". */
export function formatDate(date: Date): string {
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((p) => [p.type, p.value]),
  );

  return `${parts.day} ${parts.month} ${parts.year}`;
}

/** For <time datetime>: "2026-08-01". */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
