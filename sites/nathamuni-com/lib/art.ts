/**
 * Responsive WebP variants of the art in public/images/generated/.
 *
 * scripts/optimize-thumbnails.mjs emits `<name>-<width>.webp` beside every JPEG in that
 * folder (gitignored, rebuilt each build). Keep the widths here in step with ART_WIDTHS
 * there: a width listed here but never built would 404.
 */
export const HERO_BG = {
  widths: [960, 1920],
  // The backdrop sits at 24-40% opacity behind gradients, so phones take the small file.
  sizes: '(max-width: 640px) 50vw, 100vw',
} as const

export const PORTRAIT = {
  widths: [480, 900],
  sizes: '(max-width: 639px) 192px, 320px',
} as const

export const TILE = {
  widths: [480, 900],
  sizes: '(max-width: 640px) 50vw, 240px',
} as const

/** `/images/generated/x` (no extension) + [480, 900] -> "…/x-480.webp 480w, …/x-900.webp 900w". */
export function webpSrcSet(base: string, widths: readonly number[]): string {
  return widths.map((w) => `${base}-${w}.webp ${w}w`).join(', ')
}
