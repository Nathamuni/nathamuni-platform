import { describe, expect, it } from 'vitest'
import data from './transcripts.json'
import { isPublishable } from './transcript-rule.mjs'
import { getTranscript, toParagraphs } from './transcripts'
import { getAllVideos } from './videos'
import { videoSeoDescription, videoSeoTitle } from './video-seo'

const ok = { status: 'ok', text: 'vanakkam', english: 'I lift every day. '.repeat(20) }

describe('isPublishable', () => {
  it('publishes his own speech', () => expect(isPublishable(ok)).toBe(true))
  it.each([
    ['held entries', { ...ok, hold: 'song lyrics' }],
    ['no speech', { status: 'no-speech' }],
    ['very short clips', { ...ok, english: 'Hey hey, quiet.' }],
    ['phone numbers', { ...ok, text: 'call 98765 43210' }],
    ['strong swearing', { ...ok, english: ok.english + 'fucking' }],
    ['a missing entry', undefined],
  ])('keeps back %s', (_name, entry) => expect(isPublishable(entry)).toBe(false))
})

describe('the real library', () => {
  const shown = getAllVideos().flatMap((v) => {
    const t = getTranscript(v)
    return t ? [{ v, t }] : []
  })
  it('publishes most reels and never a held one', () => {
    expect(shown.length).toBeGreaterThan(130)
    const held = Object.values(data as Record<string, { hold?: string; english?: string }>).filter((e) => e.hold)
    expect(held.length).toBeGreaterThan(0)
    const text = shown.map(({ t }) => t.english.join(' ')).join(' ')
    for (const h of held) if (h.english) expect(text).not.toContain(h.english.slice(0, 60))
  })
  it('gives each topic reel its own search title, uncut, naming him in the description', () => {
    const titled = shown.filter(({ t }) => t.topic)
    const titles = titled.map(({ v, t }) => videoSeoTitle(v, t.topic))
    expect(new Set(titles).size).toBe(titles.length)
    for (const { v, t } of titled) {
      expect(videoSeoTitle(v, t.topic).length).toBeLessThanOrEqual(51)
      expect(videoSeoDescription(v, t.topic)).toContain('@nathamuni_')
    }
  })
})

describe('toParagraphs', () => {
  it('groups sentences and loses no words', () => {
    const text = 'One. Two! Three? Four. "Five." Six without an end'
    const out = toParagraphs(text)
    expect(out).toHaveLength(2)
    expect(out.join(' ')).toBe(text)
  })
})
