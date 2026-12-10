'use client'

import Link from 'next/link'
import Script from 'next/script'
import { useState } from 'react'

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

const EXAMPLES = [
  'A doctor visit once in 2 weeks',
  '50 kg rice every month',
  'Warm blankets for 20 students before winter',
  'Someone to repair the roof of the study hall',
]

const FIELDS = [
  { name: 'name', label: 'Pathashala name', max: 120, auto: 'organization' },
  { name: 'contact', label: 'Contact person', max: 80, auto: 'name' },
  { name: 'phone', label: 'Mobile / WhatsApp number', max: 16, auto: 'tel', type: 'tel' },
  { name: 'place', label: 'Town and district', max: 80, auto: 'address-level2' },
]

export function PostForm() {
  const [needs, setNeeds] = useState([''])
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null)
  const [pinNote, setPinNote] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [doneId, setDoneId] = useState('')

  function locate() {
    if (!navigator.geolocation) return setPinNote('This device cannot share its location.')
    setPinNote('Finding you…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPin({ lat: coords.latitude, lng: coords.longitude })
        setPinNote('Location added ✓')
      },
      () => setPinNote('Could not get the location. The address is enough.'),
      { timeout: 10000 }
    )
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/patashala', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...Object.fromEntries(form),
          turnstile: form.get('cf-turnstile-response'),
          consent: form.get('consent') === 'on',
          needs,
          ...pin,
        }),
      })
      const data = await res.json()
      if (!res.ok) setError(data.error ?? 'Something went wrong. Please try again.')
      else setDoneId(data.id ?? '')
    } catch {
      setError('Could not reach the server. Check your connection.')
    }
    setSending(false)
  }

  if (doneId) {
    return (
      <div className="pt-done" role="status">
        <h2 className="pt-h2">Your needs are now live</h2>
        <p className="pt-meta">Share the link with people who may help. It stays listed for 60 days.</p>
        <Link href={`/patashala/view?id=${doneId}`} className="pt-btn is-primary">Open your page</Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="pt-form">
      {FIELDS.map((f) => (
        <label key={f.name}>
          <span>{f.label}</span>
          <input className="pt-input" name={f.name} type={f.type ?? 'text'} autoComplete={f.auto} maxLength={f.max} required />
        </label>
      ))}
      <label>
        <span>Full address</span>
        <textarea className="pt-input" name="address" rows={3} maxLength={400} required />
      </label>
      <div className="pt-row">
        <button type="button" className="pt-btn" onClick={locate}>Use my current location</button>
        <span className="pt-meta" role="status">{pinNote || 'Optional. Press this while at the pathashala.'}</span>
      </div>
      <label>
        <span>Number of students</span>
        <input className="pt-input" name="students" type="number" inputMode="numeric" min={1} max={5000} required />
      </label>

      <fieldset className="pt-fieldset">
        <legend className="pt-h2">What do you need?</legend>
        <p className="pt-meta">Write in your own words, in any language. It is shown exactly as you type it.</p>
        <div className="pt-meta">
          For example:
          <ul className="pt-examples">
            {EXAMPLES.map((example) => <li key={example}>{example}</li>)}
          </ul>
        </div>
        {needs.map((value, i) => (
          <div key={i} className="pt-need-row">
            <textarea
              className="pt-input"
              rows={3}
              maxLength={600}
              aria-label={`Need ${i + 1}`}
              placeholder={`e.g. ${EXAMPLES[i % EXAMPLES.length]}`}
              value={value}
              required={i === 0}
              onChange={(e) => setNeeds(needs.map((n, j) => (j === i ? e.target.value : n)))}
            />
            {needs.length > 1 && (
              <button type="button" className="pt-report" onClick={() => setNeeds(needs.filter((_, j) => j !== i))}>
                Remove need {i + 1}
              </button>
            )}
          </div>
        ))}
        {needs.length < 15 && (
          <button type="button" className="pt-btn" onClick={() => setNeeds([...needs, ''])}>+ Add another need</button>
        )}
      </fieldset>

      <label className="pt-consent">
        <input type="checkbox" name="consent" required />
        <span>
          These details are true, and I agree that the contact name, number and address are shown publicly.
          I have not included children&apos;s names.
        </span>
      </label>
      {/* Honeypot: invisible to people, tempting to bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="pt-trap" />
      {TURNSTILE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_KEY} />
        </>
      )}
      {error && <p role="alert" className="pt-error">{error}</p>}
      <button type="submit" className="pt-btn is-primary" disabled={sending}>
        {sending ? 'Posting…' : 'Post our needs'}
      </button>
    </form>
  )
}
