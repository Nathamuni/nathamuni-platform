'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { mapsUrl, whatsappUrl, type Patashala } from '@/lib/patashala'
import { Badge } from './Badge'
import { Disclaimer } from './Disclaimer'

export function PatashalaView() {
  const [item, setItem] = useState<Patashala | null>(null)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id') ?? ''
    fetch(`/api/patashala?id=${encodeURIComponent(id || '-')}`)
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) setError(data.error)
        else setItem(data.item)
      })
      .catch(() => setError('Could not load this page. Please refresh.'))
  }, [])

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: item?.name, url })
      else {
        await navigator.clipboard.writeText(url)
        setNote('Link copied.')
      }
    } catch {
      // Closing the share sheet is not an error.
    }
  }

  async function report() {
    if (!item || !window.confirm('Report this entry as wrong or fake?')) return
    const res = await fetch('/api/patashala/report', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: item.id }),
    }).catch(() => null)
    setNote(res?.ok ? 'Thank you. It will be checked.' : 'Could not send the report. Try later.')
  }

  const back = <Link href="/patashala" className="pt-back">← All pathashalas</Link>
  if (error) return <>{back}<p className="pt-note" role="alert">{error}</p></>
  if (!item) return <p className="pt-note" role="status">Loading…</p>

  return (
    <article className="pt-detail">
      {back}
      <Badge verified={item.verified} />
      <h1 className="pt-title">{item.name}</h1>
      <p className="pt-meta">
        {item.place}
        {item.students ? ` · ${item.students} students` : ''}
      </p>

      <Disclaimer />

      <div className="pt-actions">
        <a className="pt-btn is-primary" href={`tel:${item.phone}`}>Call</a>
        <a className="pt-btn" href={whatsappUrl(item)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="pt-btn" href={mapsUrl(item)} target="_blank" rel="noopener noreferrer">Directions</a>
        <button type="button" className="pt-btn" onClick={share}>Share</button>
      </div>

      <h2 className="pt-h2">What they need</h2>
      <ol className="pt-needs">
        {item.needs.map((n, i) => (
          <li key={i} className="pt-need-row">
            <span className="pt-num" aria-hidden="true">{i + 1}</span>
            <p className="pt-need pt-need-body">{n}</p>
          </li>
        ))}
      </ol>

      <h2 className="pt-h2">Contact</h2>
      <p className="pt-words">
        {[
          item.contact_role ? `${item.contact_name}, ${item.contact_role}` : item.contact_name,
          `Personal: ${item.phone}`,
          ...(item.office_phone ? [`Pathashala: ${item.office_phone}`] : []),
          item.address,
        ].join('\n')}
      </p>
      {item.office_phone && <a className="pt-btn" href={`tel:${item.office_phone}`}>Call the pathashala</a>}

      {!item.verified && <p className="pt-note">This entry has not been checked yet.</p>}
      <button type="button" className="pt-report" onClick={report}>Report this entry</button>
      <p role="status" className="pt-note">{note}</p>
    </article>
  )
}
