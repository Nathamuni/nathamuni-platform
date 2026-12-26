import { describe, it, expect, vi, afterEach } from 'vitest'
import { mergeLive, liveVideos } from './igmedia.mjs'
import { pickVideo } from './dmui.mjs'

const SAVED = [
  { title: 'Hand-edited title', instagramUrl: 'https://www.instagram.com/reel/OLD1/', thumbnail: '/images/thumbnails/OLD1.jpg', publishedAt: '2026-12-24T10:00:00+0000', views: 9 },
  { title: 'Older', instagramUrl: 'https://www.instagram.com/reel/OLD2/', thumbnail: '/images/thumbnails/OLD2.jpg', publishedAt: '2026-12-20T10:00:00+0000' },
]
const NEW = { permalink: 'https://www.instagram.com/reel/NEW1/', caption: '#tamil\nPuthu reel vandhachu #gym', media_type: 'VIDEO', thumbnail_url: 'https://cdn/new.jpg', timestamp: '2026-12-26T09:00:00+0000' }
const env = { INBOX: { get: async () => null }, IG_ACCESS_TOKEN: 'test-token' }

afterEach(() => vi.unstubAllGlobals())

describe('mergeLive', () => {
  it('puts a reel the sync has not seen first in the picker', () => {
    const [album, list] = pickVideo({ videos: mergeLive(SAVED, [NEW]), live: true }, 0)
    expect(album.album[0]).toEqual({ url: 'https://cdn/new.jpg', caption: '1. Puthu reel vandhachu' })
    expect(list.buttons[0][0].d).toBe('dm:v:NEW1')
  })
  it('keeps the saved title and never lists a reel twice', () => {
    const out = mergeLive(SAVED, [{ ...NEW, permalink: 'https://www.instagram.com/reel/OLD1/' }])
    expect(out).toHaveLength(2)
    expect(out[0]).toMatchObject({ title: 'Hand-edited title', views: 9, thumbnail: 'https://cdn/new.jpg' })
  })
  it('names a post without a usable caption, and never uses a video file as a cover', () => {
    const out = mergeLive([], [
      { ...NEW, caption: undefined, thumbnail_url: undefined, media_url: 'https://cdn/a.mp4' },
      { ...NEW, permalink: 'https://www.instagram.com/p/PIC1/', caption: '🔥', media_type: 'IMAGE', thumbnail_url: undefined, media_url: 'https://cdn/a.jpg' },
    ])
    expect(out.map((v) => [v.title, v.thumbnail])).toEqual([['Reel', ''], ['Post', 'https://cdn/a.jpg']])
  })
})

describe('liveVideos', () => {
  it('asks Instagram once and marks the list live', async () => {
    const f = vi.fn(async () => Response.json({ data: [NEW] }))
    vi.stubGlobal('fetch', f)
    const out = await liveVideos(env, async () => SAVED)
    expect(out.live).toBe(true)
    expect(out.videos).toHaveLength(3)
    expect(f).toHaveBeenCalledTimes(1)
    expect(String(f.mock.calls[0][0])).toContain('/me/media?fields=')
    expect(String(f.mock.calls[0][0])).not.toContain('test-token')
  })
  it('falls back to the saved list when Instagram refuses', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ error: { message: 'token expired' } }, { status: 400 }))
    const out = await liveVideos(env, async () => SAVED)
    expect(out).toMatchObject({ live: false })
    expect(out.videos).toHaveLength(2)
  })
})
