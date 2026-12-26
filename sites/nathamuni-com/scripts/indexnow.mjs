#!/usr/bin/env node
/**
 * Tells IndexNow search engines (Bing, Yandex, Naver, Seznam) which pages changed, so they
 * recrawl within hours instead of weeks. Bing's index also feeds several AI assistants.
 * Google does not take part; it reads the sitemap instead.
 *
 *   node scripts/indexnow.mjs            # pages dated within the last 3 days (daily job)
 *   node scripts/indexnow.mjs --all      # every page; use after a site-wide change
 *   node scripts/indexnow.mjs --dry-run  # print, send nothing
 *
 * Reads the live sitemap, so only deployed pages are sent. Always exits 0: a search
 * engine being down must not fail the sync that calls this.
 */
const HOST = 'nathamuni.com'
// Not a secret: IndexNow proves ownership by finding this same value at /<key>.txt.
const KEY = '7c1f4be29a6d4d0f8b53e6a2c9d07f14'
const DAYS = 3

export function pickUrls(sitemapXml, { all = false, now = Date.now() } = {}) {
  return [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map(([, block]) => ({
      loc: block.match(/<loc>([^<]+)<\/loc>/)?.[1],
      lastmod: block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
    }))
    .filter(({ loc, lastmod }) => loc && (all || (lastmod && now - Date.parse(lastmod) <= DAYS * 864e5)))
    .map(({ loc }) => loc)
}

async function main() {
  const args = process.argv.slice(2)
  try {
    const res = await fetch(`https://${HOST}/sitemap.xml`)
    if (!res.ok) throw new Error(`sitemap returned HTTP ${res.status}`)
    const urlList = pickUrls(await res.text(), { all: args.includes('--all') })
    if (urlList.length === 0) return console.log('indexnow: nothing new to submit')
    if (args.includes('--dry-run')) return console.log(urlList.join('\n'))
    const sent = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
    })
    console.log(`indexnow: ${urlList.length} URLs -> HTTP ${sent.status}`)
    if (!sent.ok) console.warn(`::warning::IndexNow refused the submission: ${(await sent.text()).slice(0, 300)}`)
  } catch (err) {
    console.warn(`::warning::IndexNow submission skipped: ${err.message}`)
  }
}

if (process.argv[1]?.endsWith('indexnow.mjs')) await main()
