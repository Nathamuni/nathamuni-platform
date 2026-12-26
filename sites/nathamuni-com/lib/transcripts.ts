import data from './transcripts.json'
import { codeOf, isPublishable } from './transcript-rule.mjs'
import type { Video } from './video-search'

/** Server-side only: transcripts.json is about a megabyte and must not reach the browser bundle. */
interface Entry {
  status: string
  text?: string
  english?: string
  topic?: string
  hold?: string
  transcribedAt?: string
}

export interface Transcript {
  /** Plain English search title, when the caption does not say what the reel is about. */
  topic?: string
  english: string[]
  original: string[]
  /** ISO date the text appeared on the page. */
  updated: string
}

// Transcripts went public on this day, so no page changed earlier because of one.
const FIRST_PUBLISHED = '2026-12-26'

/** Speech arrives as one block; about four sentences per paragraph is readable on a phone. */
export function toParagraphs(text: string, perParagraph = 4): string[] {
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?]+(?:[.!?]+["'’”)]*|$)\s*/g) ?? []
  const out: string[] = []
  for (let i = 0; i < sentences.length; i += perParagraph) {
    out.push(sentences.slice(i, i + perParagraph).join('').trim())
  }
  return out.filter(Boolean)
}

export function getTranscript(video: Video): Transcript | null {
  const entry = (data as Record<string, Entry>)[codeOf(video.instagramUrl)]
  if (!isPublishable(entry)) return null
  const made = entry.transcribedAt?.slice(0, 10) ?? FIRST_PUBLISHED
  return {
    topic: entry.topic,
    english: toParagraphs(entry.english ?? ''),
    original: toParagraphs(entry.text ?? ''),
    updated: made > FIRST_PUBLISHED ? made : FIRST_PUBLISHED,
  }
}
