/**
 * Slug derivation per PRD §15.2: lowercase, strip diacritics, non-alphanumeric →
 * hyphen, collapse repeated hyphens, trim leading/trailing hyphens, cap length.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip combining diacritic marks
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}
