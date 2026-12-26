import type { Video } from './video-search'

/**
 * Search-facing titles and descriptions for video pages.
 *
 * Titles in videos.json are raw Instagram captions: some are a link, a row of tagged
 * accounts, a lone emoji or just a date. The page keeps showing them as written; these
 * helpers only decide what the <title>, description and structured data say.
 */
const MAX_TITLE = 50
const MAX_LEAD = 80

function cleanCaption(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[@#][\p{L}\p{N}_.]+/gu, ' ')
    // Emoji with their joiners, skin tones and variation selectors.
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u200d\ufe0f\u20e3]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/^[\s.,:;~|–—-]+|[\s,:;~|–—-]+$/g, '')
    .trim()
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return `${cut.slice(0, space > max / 2 ? space : max).replace(/[\s.,:;–—-]+$/, '')}…`
}

function niceDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

const kindOf = (video: Video) => (video.mediaType === 'post' ? 'Post' : 'Reel')

/** True when the caption still says something once links, tags and emoji are gone. */
function isMeaningful(cleaned: string): boolean {
  if (/^(Reel|Post) · /.test(cleaned) || /full video link/i.test(cleaned)) return false
  return (cleaned.match(/\p{L}/gu) ?? []).length >= 6
}

/** `topic` comes from the reel's transcript and wins: it says what the reel is about. */
export function videoSeoTitle(video: Video, topic?: string): string {
  if (topic) return clip(topic, MAX_TITLE)
  const cleaned = cleanCaption(video.title)
  if (isMeaningful(cleaned)) return clip(cleaned, MAX_TITLE)
  // Several untitled posts can share a day; the sync numbers their ids -2, -3, …
  const nth = video.id.match(/^new-reel-\d{4}-\d{2}-\d{2}-(\d+)$/)?.[1]
  return `${video.category} ${kindOf(video)}, ${niceDate(video.publishedDate)}${nth ? ` (${nth})` : ''}`
}

export function videoSeoDescription(video: Video, topic?: string): string {
  if (topic) {
    return `${topic}${/[.!?]$/.test(topic) ? '' : '.'} Reel by Nathamuni S R (@nathamuni_), Tamil creator from Trichy, with the full transcript in English and Tamil. ${niceDate(video.publishedDate)}.`
  }
  const lead = cleanCaption(video.shortDescription)
  const credit = `${kindOf(video)} by Nathamuni S R (@nathamuni_), Tamil creator from Trichy. ${video.category}, ${niceDate(video.publishedDate)}.`
  if (!isMeaningful(lead)) return credit
  const clipped = clip(lead, MAX_LEAD)
  return `${clipped}${/[.!?…]$/.test(clipped) ? '' : '.'} ${credit}`
}
