import type { Metadata } from 'next'
import { PatashalaView } from '@/components/patashala/PatashalaView'

export const metadata: Metadata = {
  title: 'Pathashala',
  robots: { index: false },
}

export default function ViewPage() {
  return (
    <section className="section pt-narrow">
      <PatashalaView />
    </section>
  )
}
