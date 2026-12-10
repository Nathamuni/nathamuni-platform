/**
 * /patashala: a pathashala posts what it needs; anyone can read it and contact them.
 *
 * No logins, and a post is public at once (owner's decision). The controls are: same-origin
 * check, honeypot, optional Turnstile, a per-IP hourly limit, 60 day expiry, a report button,
 * and owner moderation from Telegram (/patashala). Need text is stored as written.
 * Table: D1 `patashala` (migrations/0003_patashala.sql).
 */

import { normalisePhone, turnstileOk } from './diet.mjs'
import { ROLES } from '../lib/patashala-form.mjs'

export const PATASHALA_PATH = '/api/patashala'
export const POSTS_PER_IP_HOURLY = 3
export const REPORTS_PER_IP_HOURLY = 5
export const LIVE_DAYS = 60
export const MAX_NEEDS = 15
const NEED_MAX = 600
const DAY_MS = 86_400_000

const PUBLIC_COLUMNS = 'id, at, name, contact_name, contact_role, phone, office_phone, place, address, lat, lng, students, needs, verified'

const json = (obj, status = 200) => Response.json(obj, { status, headers: { 'cache-control': 'no-store' } })

/** Trim only: line breaks and spacing inside the text are the writer's own. */
const text = (raw, max) => {
  const s = String(raw ?? '').replace(/\r\n?/g, '\n').trim()
  return s.length > max ? null : s
}

const coord = (raw, limit) => {
  if (raw === null || raw === undefined || raw === '') return null
  const n = Number(raw)
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : null
}

/** -> {post} or {error, field} */
export function cleanPost(body) {
  const fail = (field, error) => ({ field, error })
  const name = text(body?.name, 120)
  if (!name) return fail('name', 'Please enter the pathashala name (up to 120 characters).')
  const contact = text(body?.contact, 80)
  if (!contact) return fail('contact', 'Please enter the contact person.')
  const picked = ROLES.includes(body?.role) ? body.role : null
  const role = picked === 'Other' ? text(body?.roleOther, 60) : picked
  if (!role) return fail('role', 'Please say who the contact person is.')
  const phone = normalisePhone(body?.phone, body?.country)
  if (!phone) return fail('phone', 'Please enter a valid personal mobile number for the selected country.')
  const pincode = String(body?.pincode ?? '').trim()
  if (!/^\d{6}$/.test(pincode)) return fail('pincode', 'Please enter the 6 digit PIN code.')
  let officePhone = null
  if (String(body?.officePhone ?? '').trim()) {
    officePhone = normalisePhone(body.officePhone, body?.officeCountry)
    if (!officePhone) return fail('officePhone', 'Please check the pathashala number, or leave it empty.')
  }
  const town = text(body?.town, 80)
  if (!town) return fail('town', 'Please enter the town or village.')
  const district = text(body?.district, 60)
  if (!district) return fail('district', 'Please enter the district.')
  const place = `${town}, ${district}`
  const address = text(body?.address, 400)
  if (!address) return fail('address', 'Please enter the full address.')
  const students = Number(body?.students)
  if (!Number.isInteger(students) || students < 1 || students > 5000) return fail('students', 'Please enter the number of students (1 to 5000).')
  const raw = Array.isArray(body?.needs) ? body.needs : []
  const needs = raw.map((n) => text(n, NEED_MAX))
  if (needs.includes(null)) return fail('needs', `Each need can be up to ${NEED_MAX} characters.`)
  const filled = needs.filter(Boolean)
  if (!filled.length) return fail('needs', 'Please write at least one need.')
  if (filled.length > MAX_NEEDS) return fail('needs', `Up to ${MAX_NEEDS} needs.`)
  if (body?.consent !== true) return fail('consent', 'Please agree to show these details publicly.')
  const lat = coord(body?.lat, 90)
  const lng = coord(body?.lng, 180)
  const hasPin = lat !== null && lng !== null
  return {
    post: {
      name, contact_name: contact, contact_role: role, phone, office_phone: officePhone, place, address: `${address} - ${pincode}`, students, needs: filled,
      lat: hasPin ? lat : null, lng: hasPin ? lng : null,
    },
  }
}

const toPublic = (row) => ({ ...row, needs: JSON.parse(row.needs), verified: !!row.verified })

async function hashIp(request) {
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`patashala|${ip}`))
  return [...new Uint8Array(digest).slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function overLimit(kind, ipH, limit) {
  const key = new Request(`https://rate.nathamuni.internal/patashala-${kind}/${ipH}/${Math.floor(Date.now() / 3600_000)}`)
  const hit = await caches.default.match(key)
  const used = hit ? ((await hit.json().catch(() => null))?.count ?? 0) : 0
  if (used >= limit) return true
  await caches.default.put(key, new Response(JSON.stringify({ count: used + 1 }), { headers: { 'cache-control': 'max-age=3600' } }))
  return false
}

/** Plain text (no parse_mode), so nothing a visitor types can format or link-spoof the message. */
async function tellOwner(env, message) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return
  try {
    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message.slice(0, 3800), disable_web_page_preview: true }),
    })
  } catch (err) {
    console.error('patashala notify failed:', err.message)
  }
}

async function readBody(request) {
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return { res: json({ error: 'Not allowed.' }, 403) }
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return { res: json({ error: 'Invalid request.' }, 400) }
  try {
    return { body: (await request.json()) ?? {} }
  } catch {
    return { res: json({ error: 'Invalid request.' }, 400) }
  }
}

/** GET list (or ?id=), POST a new entry, POST /report {id}. */
export async function handlePatashala(request, env, ctx) {
  if (!env.DB) return json({ error: 'This page is being set up. Please try again soon.' }, 503)
  const url = new URL(request.url)
  const now = new Date().toISOString()
  const later = (promise) => (ctx?.waitUntil ? ctx.waitUntil(promise) : promise)

  if (request.method === 'GET' && url.pathname === PATASHALA_PATH) {
    const id = url.searchParams.get('id')
    const live = `SELECT ${PUBLIC_COLUMNS} FROM patashala WHERE hidden = 0 AND expires_at > ?`
    if (id) {
      const row = await env.DB.prepare(`${live} AND id = ?`).bind(now, id).first()
      return row ? json({ item: toPublic(row) }) : json({ error: 'This entry is no longer listed.' }, 404)
    }
    const { results } = await env.DB.prepare(`${live} ORDER BY verified DESC, at DESC LIMIT 200`).bind(now).all()
    return json({ items: results.map(toPublic) })
  }

  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)
  const { body, res } = await readBody(request)
  if (res) return res
  const ipH = await hashIp(request)

  if (url.pathname === `${PATASHALA_PATH}/report`) {
    if (await overLimit('report', ipH, REPORTS_PER_IP_HOURLY)) return json({ error: 'Too many reports. Please try later.' }, 429)
    const id = String(body.id ?? '')
    const row = await env.DB.prepare('UPDATE patashala SET reports = reports + 1 WHERE id = ? RETURNING name, reports').bind(id).first()
    if (!row) return json({ error: 'Not found.' }, 404)
    await later(tellOwner(env, `🚩 Patashala reported (${row.reports}): ${row.name}\nTo remove it: /patashala hide ${id}`))
    return json({ ok: true })
  }

  if (url.pathname !== PATASHALA_PATH) return json({ error: 'Not found.' }, 404)
  if (String(body.website ?? '').trim() !== '') return json({ ok: true }) // honeypot
  if (env.TURNSTILE_SECRET && !(await turnstileOk(env.TURNSTILE_SECRET, body.turnstile, request.headers.get('cf-connecting-ip') ?? 'unknown'))) {
    return json({ error: 'Please complete the check and try again.' }, 400)
  }
  const { post, error, field } = cleanPost(body)
  if (!post) return json({ error, field }, 400)
  if (await overLimit('post', ipH, POSTS_PER_IP_HOURLY)) return json({ error: 'Too many posts. Please try again in an hour.' }, 429)

  const id = crypto.randomUUID().slice(0, 8)
  const expires = new Date(Date.now() + LIVE_DAYS * DAY_MS).toISOString()
  await env.DB.prepare(
    'INSERT INTO patashala (id, at, expires_at, name, contact_name, phone, place, address, lat, lng, students, needs, ip_hash, contact_role, office_phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(id, now, expires, post.name, post.contact_name, post.phone, post.place, post.address, post.lat, post.lng, post.students, JSON.stringify(post.needs), ipH, post.contact_role, post.office_phone)
    .run()
  await later(tellOwner(env, [
    `🪔 New patashala post (live now): ${post.name}, ${post.place}`,
    `${post.contact_name} (${post.contact_role}) ${post.phone}`,
    ...(post.office_phone ? [`Pathashala: ${post.office_phone}`] : []),
    '',
    ...post.needs.map((n) => `• ${n}`),
    '',
    `${url.origin}/patashala/view?id=${id}`,
    `After calling them: /patashala verify ${id}`,
    `To remove: /patashala hide ${id}`,
  ].join('\n')))
  return json({ ok: true, id })
}

const ACTIONS = {
  verify: ['UPDATE patashala SET verified = 1 WHERE id = ?', 'Marked verified ✅'],
  unverify: ['UPDATE patashala SET verified = 0 WHERE id = ?', 'Verification removed.'],
  hide: ['UPDATE patashala SET hidden = 1 WHERE id = ?', 'Hidden from the site.'],
  show: ['UPDATE patashala SET hidden = 0 WHERE id = ?', 'Showing on the site again.'],
  renew: ['UPDATE patashala SET expires_at = ? WHERE id = ?', `Renewed for ${LIVE_DAYS} days.`],
}

/** Owner's Telegram: "/patashala" lists the latest, "/patashala <action> <id>" moderates. */
export async function patashalaCommand(env, args) {
  if (!env.DB) return 'The database is not connected.'
  const [action = '', id = ''] = String(args ?? '').trim().split(/\s+/)
  if (!action) {
    const { results } = await env.DB.prepare('SELECT id, name, place, verified, hidden, reports, expires_at FROM patashala ORDER BY at DESC LIMIT 15').all()
    if (!results.length) return 'No patashala posts yet.'
    const now = new Date().toISOString()
    return [
      ...results.map((r) => {
        const state = r.hidden ? 'hidden' : r.expires_at <= now ? 'expired' : r.verified ? 'verified' : 'not verified'
        return `${r.id}  ${esc(r.name)}, ${esc(r.place)} (${state}${r.reports ? `, ${r.reports} reports` : ''})`
      }),
      '',
      '/patashala verify|unverify|hide|show|renew ID',
    ].join('\n')
  }
  if (!Object.hasOwn(ACTIONS, action) || !id) return 'Use: /patashala verify|unverify|hide|show|renew ID'
  const [sql, done] = ACTIONS[action]
  const values = action === 'renew' ? [new Date(Date.now() + LIVE_DAYS * DAY_MS).toISOString(), id] : [id]
  const { meta } = await env.DB.prepare(sql).bind(...values).run()
  return meta.changes ? done : 'No post with that ID.'
}

const esc = (x) => String(x).replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch])
