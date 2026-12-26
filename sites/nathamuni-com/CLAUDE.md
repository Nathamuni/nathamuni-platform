# CLAUDE.md — nathamuni.com

## Business

- **Name:** Nathamuni — personal creator content hub
- **Domain:** nathamuni.com (apex domain)
- **Category:** Personal brand / content library
- **Cloudflare Workers project:** nathamuni-platform (Workers Builds, deploys from main)
- **Platform:** Nathamuni Digital Presence Platform

## Site Commands

Run from this directory (`sites/nathamuni-com/`):

```bash
npm run dev        # localhost:3000
npm run build      # static export to out/
npm run lint
npm run type-check
npm test           # vitest
```

## Content & Assets

- **Video data:** `lib/videos.json` — auto-grown by `scripts/instagram-sync.mjs`
  (daily GitHub Action, IG_ACCESS_TOKEN secret); safe to hand-edit titles/categories/tags
- **Story archive:** `lib/stories.json` + `public/stories/` — self-hosted clips
  (Instagram deletes stories after 24h; the sync captures active ones each run)
- **Thumbnails:** originals live in `assets/thumbnails/<shortcode>.jpg` (git-tracked,
  never deployed). `scripts/optimize-thumbnails.mjs` derives the served 540w
  `.webp`/`.jpg` into `public/images/thumbnails/`, which is generated and gitignored —
  do not put files there by hand, they will not be committed
- **Diet plugin (/diet):** `npm run diet:release -- path/to/plugin.zip` copies the zip to
  `public/downloads/diet/<name>-v<version>.zip` and prepends `lib/diet.json` (version, copy and
  notes read from the zip's plugin.json + README). Released versions are immutable;
  `/diet/latest.zip` (worker/diet.mjs) redirects to the newest. The script refuses zips that
  contain an email address. Downloads are gated: a name + Indian mobile form (`components/diet/DietGate.tsx`)
  POSTs `/api/diet/lead`, which stores the lead in INBOX KV (`lead:diet:*`) and returns a 10-minute
  IP-bound HMAC token (secret `DIET_TOKEN_SECRET`); the worker serves `/downloads/diet/*.zip` and
  `/diet/latest.zip` only with that token, else redirects to `/diet?get=1` Install-step screenshots live in `public/images/diet/`, cropped to
  the main panel (no sidebar/chat history)
- **Pathashala needs (/patashala):** no-login posts, public at once, free-text needs (no categories,
  owner's choice). D1 table `patashala` (`migrations/0003_patashala.sql`, apply with
  `wrangler d1 migrations apply nathamuni-db --remote` before deploy), API `worker/patashala.mjs`,
  moderation from Telegram: `/patashala [verify|unverify|hide|show|renew ID]`
- **Profile/bio copy:** `lib/profile.ts` — single source of truth for hero/about/metadata
- **Search identity:** `lib/person.ts` (Person schema), `PROFILE.faq` in `lib/profile.ts` and
  `public/llms.txt` state the same facts; change them together. `lib/video-seo.ts` cleans reel captions
  into search titles. Reel transcripts (`lib/transcripts.json`) are public on reel pages and in search unless `lib/transcript-rule.mjs` keeps them back; add `"hold": "reason"` to an entry to hide it, `"topic"` to set its search title. Owner's to-do list: `docs/seo-manual-tasks.md`
- **Hero:** a static portrait (`components/hero/HeroPortrait.tsx`, `public/images/generated/about-portrait.jpg`);
  the hero video was dropped in v9 and `public/video/` no longer exists
- **Watch in place:** reels with `youtubeStatus: "public"` play via the click-to-load
  `components/video/YouTubePlayer.tsx`; the rest link out to Instagram

## Architecture Rules

- Static export (`output: 'export'`) + a thin Worker (`worker/index.mjs`) that serves
  assets and `/api/search` (semantic search via Workers AI bge-m3, vectors cached by
  index hash from the prebuild `search-index.json`)
- No database, but there *is* optional auth: `worker/auth.mjs` stores email +
  PBKDF2-SHA256 password hashes and a per-user progress blob in the `INBOX` KV
  namespace, behind HMAC-signed HttpOnly cookies. Accounts are opt-in; signed out,
  progress stays in localStorage. Keep `app/privacy/page.tsx` honest about this.
- The Instagram Graph API is touched by the daily sync job and by `worker/commentdm.mjs`
  (Meta comment webhook → one DM + optional public reply; rules edited at `/admin/comment-dm`,
  gated by Cloudflare Access) plus `worker/igmedia.mjs` (live reel list for Telegram `/dm`). Never by visitor traffic. Setup: `docs/comment-to-dm.md`
- Social links live in `lib/social.ts`; category colors in `lib/categoryMeta.ts`
- Instagram is the primary social CTA; YouTube is secondary until that channel is prioritized
- Mobile-first is mandatory; 3D/tilt effects are desktop-only and reduced-motion-safe
- Docs for roadmap/brand/growth/tech-backlog: `docs/`

## Deployment

- Cloudflare Workers Builds: root `sites/nathamuni-com/`, `npm run build`, wrangler
  deploys `worker/index.mjs` with `out/` as static assets (see `wrangler.jsonc`)
- Custom domain `nathamuni.com` attached in the Cloudflare dashboard
- GitHub Actions: CI (lint/type-check/test/build), daily `instagram-sync`, weekly
  `instagram-token-refresh` (needs TOKEN_REFRESH_PAT secret)
