const DAY_MS = 24 * 60 * 60 * 1000;
const NEW_DAYS = 1;
const FRESH_DAYS = 7;

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * DAY_MS],
  ['month', 30 * DAY_MS],
  ['week', 7 * DAY_MS],
  ['day', DAY_MS],
  ['hour', DAY_MS / 24],
  ['minute', DAY_MS / 24 / 60],
];

const relativeFormats = {
  long: new Intl.RelativeTimeFormat('en'),
  narrow: new Intl.RelativeTimeFormat('en', { style: 'narrow' }),
};
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

export type Freshness = 'new' | 'fresh' | 'old';

export function getFreshness(date: string): Freshness {
  const days = (Date.now() - Date.parse(date)) / DAY_MS;
  if (days < NEW_DAYS) return 'new';
  return days <= FRESH_DAYS ? 'fresh' : 'old';
}

export function formatAge(
  date: string,
  style: 'long' | 'narrow' = 'long',
): string {
  const age = Date.now() - Date.parse(date);
  for (const [unit, ms] of UNITS) {
    if (age >= ms)
      return relativeFormats[style].format(-Math.floor(age / ms), unit);
  }
  return 'just now';
}

export function formatDate(date: string): string {
  return dateFormat.format(new Date(date));
}

/** Shrinks long text so it fits on one card line. */
export function fitFontSize(
  text: string,
  baseRem: number,
  maxChars: number,
): string {
  const scale = Math.min(1, maxChars / text.length);
  return `${Math.max(0.875, baseRem * scale)}rem`;
}
