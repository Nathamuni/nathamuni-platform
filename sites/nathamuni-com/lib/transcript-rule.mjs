/**
 * Which reel transcripts may appear on the public site and in its search index.
 *
 * Shared by the pages (lib/transcripts.ts) and scripts/make-search-index.mjs, so one reel is
 * never hidden in one place and public in the other. Text is AI-made and unreviewed, so:
 *  - `hold` on an entry in transcripts.json keeps it private (songs, film clips, other
 *    people's audio, anything the owner does not want in writing). Any reason text works.
 *  - very short clips, phone numbers and strong swearing are kept out automatically.
 */
const MIN_CHARS = 200
const PHONE = /(?:\d[\s-]?){10,}/
const SWEARING = /\b(?:mother)?fuck/i

export function isPublishable(entry) {
  if (entry?.status !== 'ok' || entry.hold || (entry.english ?? '').length < MIN_CHARS) return false
  const all = `${entry.text} ${entry.english}`
  return !PHONE.test(all) && !SWEARING.test(all)
}

/** "https://www.instagram.com/reel/ABC/" → the key used in transcripts.json. */
export const codeOf = (instagramUrl) => instagramUrl.match(/\/(?:reel|p|tv)\/([\w-]+)/)?.[1] ?? ''
