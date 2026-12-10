export interface Patashala {
  id: string
  at: string
  name: string
  contact_name: string
  phone: string
  contact_role: string | null
  office_phone: string | null
  place: string
  address: string
  lat: number | null
  lng: number | null
  students: number | null
  needs: string[]
  verified: boolean
}

export const mapsUrl = (p: Patashala) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    p.lat !== null && p.lng !== null ? `${p.lat},${p.lng}` : `${p.name}, ${p.address}, ${p.place}`
  )}`

export const whatsappUrl = (p: Patashala) =>
  `https://wa.me/${p.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Namaskaram. I saw the needs of ${p.name} on nathamuni.com and would like to help.`
  )}`

/** Every word of the query must appear somewhere in the entry. */
export function matches(p: Patashala, query: string) {
  const hay = [p.name, p.place, p.address, ...p.needs].join(' ').toLocaleLowerCase()
  return query.toLocaleLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w))
}
