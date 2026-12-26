# SEO: what is done, and what only the owner can do

Updated 2026-12-26. The problem: "Nathamuni" is also the name of the 9th-10th century Sri
Vaishnava acharya, so Google and AI assistants answer about him. Every step below tells them
that Nathamuni S R (@nathamuni_) is a separate, present-day person.

## Done in code or Cloudflare

- `http://` redirects to `https://`; `www.nathamuni.com` redirects to `nathamuni.com`
- Person + ProfilePage structured data with a "not the acharya" line (`lib/person.ts`)
- "Quick answers" on /about and a matching `public/llms.txt` (edit both together)
- Clean search titles for reels whose caption is a link, tags or an emoji (`lib/video-seo.ts`)
- Image sitemap, portrait at `/images/nathamuni-s-r.jpg`
- New pages are announced to Bing and others daily (`scripts/indexnow.mjs`)

## Only you can do these (about 20 minutes, in order)

- [ ] **Google Search Console**: https://search.google.com/search-console. The domain already has a
      verification record. Sitemaps: submit `https://nathamuni.com/sitemap.xml`. Then URL
      Inspection: request indexing for `https://nathamuni.com/` and `https://nathamuni.com/about`.
- [ ] **Bing Webmaster Tools**: https://www.bing.com/webmasters, then "Import from Google Search Console".
- [ ] **Instagram**: Name field `Nathamuni S R | Tamil Creator`, website `https://nathamuni.com`.
- [ ] **YouTube** (@nathamuniofficial, name already fine): add `https://nathamuni.com` to the channel links,
      and replace the old "Logic & Launch" channel keywords with "Nathamuni", "Nathamuni S R".
- [ ] **GitHub**: profile, Website, `https://nathamuni.com`.
- [ ] **LinkedIn, Play Store developer page (BrainBox), any book listing**: same name, same link.

## What moves the ranking after that

- Links from other sites: interviews, podcasts, guest posts, college or event pages. Ask each one
  to write "Nathamuni S R" and link to nathamuni.com.
- A Wikidata entry, once two or three independent articles about you exist. Before that it is
  likely to be deleted.

## Check monthly

- Search Console, Performance, queries containing "nathamuni": impressions and position.
- Expect "Nathamuni S R", "nathamuni instagram" and "nathamuni calisthenics" to move first. The
  bare word "Nathamuni" competes with Wikipedia and may never be a guaranteed first place.
