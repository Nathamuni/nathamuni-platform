import type { Metadata } from 'next'
import { AboutContent } from '@/components/about/AboutContent'
import { PERSON_IMAGE, personJsonLd } from '@/lib/person'
import { SITE_URL } from '@/lib/site'
import insights from '@/lib/insights.json'

export const metadata: Metadata = {
  title: { absolute: 'Who is Nathamuni S R? Tamil Creator & AI Researcher' },
  description:
    'Nathamuni S R (@nathamuni_) is a Tamil content creator, AI researcher and author from Trichy, India. His story, work, book and official accounts.',
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'profile',
    url: '/about',
    images: [{ url: PERSON_IMAGE, width: 900, height: 1125, alt: 'Nathamuni S R' }],
  },
}

const profilePageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${SITE_URL}/about`,
  dateModified: insights.fetchedAt,
  mainEntity: personJsonLd,
}

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageJsonLd) }}
      />
      <AboutContent />
    </>
  )
}
