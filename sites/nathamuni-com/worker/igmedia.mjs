/**
 * The owner's newest posts, read live from Instagram for the Telegram /dm picker.
 *
 * lib/videos.json is only refreshed twice a day, but a DM is nearly always for the reel that
 * was just posted. One /me/media call per picker, owner chat only, never visitor traffic.
 * A scheduled reel is not in this list until Instagram publishes it.
 */
import { graphGet, shortcodeOf } from './commentdm.mjs'

const LIVE_COUNT = 25
const FIELDS = 'permalink,caption,media_type,media_url,thumbnail_url,timestamp'

/** First caption line without hashtags, or "Reel" / "Post" when there is none. */
function titleOf(m) {
  const line = String(m.caption || '')
    .replace(/#[\p{L}\p{N}\p{M}_]+/gu, '')
    .split('\n')
    .map((l) => l.trim())
    .find((l) => /[\p{L}\p{N}]/u.test(l))
  return line || (m.media_type === 'VIDEO' ? 'Reel' : 'Post')
}

/** Pure: live posts over the saved library. Saved titles win (they may be hand-edited), live covers win. */
export function mergeLive(saved, media) {
  const byCode = new Map((saved || []).map((v) => [shortcodeOf(v.instagramUrl), v]))
  const live = []
  for (const m of media || []) {
    const sc = shortcodeOf(m.permalink)
    if (!sc) continue
    const old = byCode.get(sc)
    byCode.delete(sc)
    live.push({
      ...old,
      title: old?.title || titleOf(m),
      instagramUrl: m.permalink,
      thumbnail: m.thumbnail_url || (m.media_type === 'VIDEO' ? '' : m.media_url) || old?.thumbnail || '',
      publishedAt: m.timestamp || old?.publishedAt,
    })
  }
  return [...live, ...byCode.values()]
}

/** { videos, live }: live is false when Instagram did not answer and only the saved list is there. */
export async function liveVideos(env, loadSaved) {
  const [saved, media] = await Promise.all([
    loadSaved(),
    graphGet(env, `/me/media?fields=${FIELDS}&limit=${LIVE_COUNT}`, AbortSignal.timeout(8000)).then(
      (r) => r.data || [],
      (err) => (console.error('live media failed:', err.message), null),
    ),
  ])
  return { videos: mergeLive(saved, media), live: media !== null }
}
