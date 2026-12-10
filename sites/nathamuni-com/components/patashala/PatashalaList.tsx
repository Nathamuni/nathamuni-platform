'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { matches, type Patashala } from '@/lib/patashala'
import { Badge } from './Badge'

export function PatashalaList() {
  const [items, setItems] = useState<Patashala[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    fetch('/api/patashala')
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        setItems(data.items)
      })
      .catch(() => setError('Could not load the list. Please refresh.'))
  }, [])

  if (error) return <p className="pt-note" role="alert">{error}</p>
  if (!items) return <p className="pt-note" role="status">Loading…</p>
  if (!items.length) return <p className="pt-note">No pathashala has posted yet. Be the first.</p>

  const shown = items.filter((p) => matches(p, query))
  return (
    <>
      <input
        type="search"
        className="pt-input pt-search"
        placeholder="Search a need or a town, e.g. rice, Kumbakonam"
        aria-label="Search needs or towns"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {!shown.length && <p className="pt-note">Nothing matches that search.</p>}
      <ul className="pt-grid">
        {shown.map((p) => (
          <li key={p.id}>
            <Link href={`/patashala/view?id=${p.id}`} className="pt-card">
              <Badge verified={p.verified} />
              <h2 className="pt-name">{p.name}</h2>
              <p className="pt-meta">
                {p.place}
                {p.students ? ` · ${p.students} students` : ''}
              </p>
              <ul className="pt-card-needs">
                {p.needs.slice(0, 3).map((n, i) => <li key={i}>{n}</li>)}
              </ul>
              <span className="pt-more">
                {p.needs.length > 3 ? `See all ${p.needs.length} needs` : 'View and help'} →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
