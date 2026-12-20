// When the site was last updated: the last commit's date, baked in at build time (see next.config.js).

export const LAST_UPDATED = process.env.NEXT_PUBLIC_LAST_UPDATED || '';

/** "20 December 2026" / "20 ديسمبر 2026"; empty if the date is missing or malformed. */
export function formatUpdated(lang: 'en' | 'ar', iso: string = LAST_UPDATED): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
