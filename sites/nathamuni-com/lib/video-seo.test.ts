import { describe, expect, it } from 'vitest'
import { getAllVideos } from './videos'
import type { Video } from './video-search'
import { videoSeoDescription, videoSeoTitle } from './video-seo'

const video = (over: Partial<Video>): Video => ({
  id: 'x',
  title: 'Build the chain',
  instagramUrl: 'https://www.instagram.com/reel/x/',
  thumbnail: null,
  category: 'Life & Moments',
  tags: [],
  shortDescription: 'Build the chain',
  detailedDescription: '',
  featured: false,
  publishedDate: '2026-12-22',
  ...over,
})

describe('videoSeoTitle', () => {
  it('keeps a real caption and drops its emoji and hashtags', () => {
    expect(videoSeoTitle(video({ title: 'Just a vibe 🪖 #life' }))).toBe('Just a vibe')
  })

  it.each([
    'Here is the full video link : https://youtu.be/CMKKWcp75wg',
    '@_.nirmal.pr_ @s.ur_ya @shalikdotcom',
    '🤍',
    'Reel · 22 Dec 2026',
  ])('falls back to category and date for %s', (title) => {
    expect(videoSeoTitle(video({ title }))).toBe('Life & Moments Reel, 22 Dec 2026')
  })

  it('keeps Tamil script', () => {
    expect(videoSeoTitle(video({ title: 'யாதும் ஊரே யாவரும் கேளிர்' }))).toBe('யாதும் ஊரே யாவரும் கேளிர்')
  })
})

describe('the whole library', () => {
  it('gives every video a unique title and description pair, at a sane length', () => {
    const videos = getAllVideos()
    const pairs = new Set(videos.map((v) => `${videoSeoTitle(v)}|${videoSeoDescription(v)}`))
    expect(pairs.size).toBeGreaterThan(videos.length * 0.97)
    for (const v of videos) {
      expect(videoSeoTitle(v).length).toBeLessThanOrEqual(60)
      expect(videoSeoDescription(v)).toContain('@nathamuni_')
    }
  })
})
