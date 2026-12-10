'use client'

import Link from 'next/link'
import Script from 'next/script'
import { useRef, useState } from 'react'
import { COUNTRIES, DISTRICTS, ROLES, placeFromGeocode, placeFromPincode } from '@/lib/patashala-form.mjs'
import { PhoneField } from './PhoneField'

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

const EXAMPLES = [
  'A doctor visit once in 2 weeks',
  '50 kg rice every month',
  'Warm blankets for 20 students before winter',
  'Someone to repair the roof of the study hall',
]

export function PostForm() {
  const [needs, setNeeds] = useState([''])
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null)
  const [pinNote, setPinNote] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [doneId, setDoneId] = useState('')
  const [role, setRole] = useState('')
  const [pinCodeNote, setPinCodeNote] = useState('Town and district fill in from this.')
  const formRef = useRef<HTMLFormElement>(null)

  /** A new PIN code replaces town and district; both stay editable. */
  async function fillFromPincode(pin: string) {
    if (!/^\d{6}$/.test(pin)) return
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`)
      const found = placeFromPincode(await res.json())
      if (!found) return setPinCodeNote('PIN code not found. Please type the town and district.')
      for (const [name, value] of Object.entries(found)) {
        const box = formRef.current?.elements.namedItem(name) as HTMLInputElement | null
        if (box) box.value = value
      }
      setPinCodeNote('Town and district filled ✓')
    } catch {
      setPinCodeNote('Please type the town and district.')
    }
  }

  /** Fills only the empty boxes, so nothing already typed is overwritten. */
  async function fillAddress(lat: number, lng: number) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=en&lat=${lat}&lon=${lng}`
      )
      if (!res.ok) throw new Error()
      const found = placeFromGeocode(await res.json())
      if (!found.town && !found.pincode) throw new Error()
      for (const [name, value] of Object.entries(found)) {
        const box = formRef.current?.elements.namedItem(name) as HTMLInputElement | null
        if (box && value && !box.value.trim()) box.value = value.slice(0, box.maxLength > 0 ? box.maxLength : undefined)
      }
      setPinNote('Location filled in ✓ Please check the address.')
    } catch {
      setPinNote('Location saved ✓ Please type the address.')
    }
  }

  function locate() {
    if (!navigator.geolocation) return setPinNote('This device cannot share its location.')
    setPinNote('Finding you…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPin({ lat: coords.latitude, lng: coords.longitude })
        fillAddress(coords.latitude, coords.longitude)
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
    <form ref={formRef} onSubmit={submit} className="pt-form">
      <label>
        <span>Pathashala name</span>
        <input className="pt-input" name="name" autoComplete="organization" maxLength={120} required />
      </label>
      <div className="pt-two">
        <label>
          <span>Contact person</span>
          <input className="pt-input" name="contact" autoComplete="name" maxLength={80} required />
        </label>
        <label>
          <span>Who are they?</span>
          <select className="pt-input" name="role" value={role} onChange={(e) => setRole(e.target.value)} required>
            <option value="" disabled>Choose one</option>
            {ROLES.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
      </div>
      {role === 'Other' && (
        <label>
          <span>Please write who they are</span>
          <input className="pt-input" name="roleOther" maxLength={60} required />
        </label>
      )}
      <PhoneField label="Personal mobile / WhatsApp" name="phone" codeName="country" countries={COUNTRIES} required />
      <PhoneField label="Pathashala number (optional)" name="officePhone" codeName="officeCountry" countries={COUNTRIES} />
      <div className="pt-row">
        <button type="button" className="pt-btn" onClick={locate}>Use my current location</button>
        <span className="pt-meta" role="status">{pinNote || 'Press this while at the pathashala to fill the address.'}</span>
      </div>
      <label>
        <span>PIN code</span>
        <input className="pt-input" name="pincode" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{6}" maxLength={6} placeholder="612001" required onChange={(e) => fillFromPincode(e.target.value)} />
        <span role="status">{pinCodeNote}</span>
      </label>
      <label>
        <span>Door number, street and landmark</span>
        <textarea className="pt-input" name="address" rows={2} maxLength={400} required />
      </label>
      <div className="pt-two">
        <label>
          <span>Town or village</span>
          <input className="pt-input" name="town" autoComplete="address-level2" maxLength={80} required />
        </label>
        <label>
          <span>District</span>
          <input className="pt-input" name="district" list="pt-districts" placeholder="Start typing" maxLength={60} required />
          <datalist id="pt-districts">
            {DISTRICTS.map((district) => <option key={district} value={district} />)}
          </datalist>
        </label>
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
        <ol className="pt-need-list">
          {needs.map((value, i) => (
            <li key={i} className="pt-need-row">
              <span className="pt-num" aria-hidden="true">{i + 1}</span>
              <div className="pt-need-body">
                <textarea
                  className="pt-input"
                  rows={2}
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
            </li>
          ))}
        </ol>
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
