import { PROFILE } from './profile'
import { SITE_URL } from './site'
import { SOCIAL_LINKS } from './social'
import insights from './insights.json'

export const PERSON_ID = `${SITE_URL}/#person`

/** Named after the person, not the slot: image search reads the file name. */
export const PERSON_IMAGE = '/images/nathamuni-s-r.jpg'

/** Compact node for `author` fields; resolves to the full Person by @id. */
export const personRef = { '@type': 'Person', '@id': PERSON_ID, name: PROFILE.name, url: SITE_URL }

/**
 * Rich Person entity. The extra attributes (full name, education, location, expertise,
 * accounts) exist to separate this living creator from the historical Sri Vaishnava
 * acharya "Nathamuni", so search engines treat him as his own entity. The follower count
 * comes from the daily Instagram sync.
 */
export const personJsonLd = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: PROFILE.name,
  alternateName: PROFILE.alternateNames,
  url: SITE_URL,
  mainEntityOfPage: `${SITE_URL}/about`,
  image: `${SITE_URL}${PERSON_IMAGE}`,
  jobTitle: ['Content Creator', 'Chief AI Officer', 'Freelance AI Consultant', 'AI Researcher', 'Author'],
  description: PROFILE.metaDescription,
  disambiguatingDescription: PROFILE.disambiguation,
  nationality: { '@type': 'Country', name: 'India' },
  birthPlace: { '@type': 'Place', name: PROFILE.birthPlace },
  homeLocation: { '@type': 'Place', name: PROFILE.homeLocation },
  alumniOf: { '@type': 'CollegeOrUniversity', name: PROFILE.alumniOf },
  knowsAbout: PROFILE.knowsAbout,
  knowsLanguage: ['ta', 'en'],
  interactionStatistic: {
    '@type': 'InteractionCounter',
    interactionType: 'https://schema.org/FollowAction',
    interactionService: { '@type': 'WebSite', name: 'Instagram', url: SOCIAL_LINKS.instagram },
    userInteractionCount: insights.followersCount,
  },
  sameAs: [SOCIAL_LINKS.instagram, SOCIAL_LINKS.youtube, PROFILE.githubUrl],
}
