import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { Disclaimer } from '@/components/patashala/Disclaimer'
import { PatashalaList } from '@/components/patashala/PatashalaList'

export const metadata: Metadata = {
  title: 'Pathashala needs',
  description: 'See what Veda pathashalas need and contact them directly to help.',
  alternates: { canonical: '/patashala' },
}

export default function PatashalaPage() {
  return (
    <section className="section">
      <PageHeader title="Pathashala needs" lede="See what students need and help the pathashala directly.">
        <Link href="/patashala/post" className="pt-btn is-primary pt-cta">Post your pathashala&apos;s needs</Link>
      </PageHeader>
      <Disclaimer />
      <PatashalaList />
    </section>
  )
}
