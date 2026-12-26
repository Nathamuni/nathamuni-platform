/**
 * Single source of truth for who Nathamuni is.
 *
 * Every page (hero, about, metadata, structured data) reads from here —
 * update your bio, roles, or promise in this one file and the whole site
 * follows. No component edits needed.
 */
export const PROFILE = {
  name: 'Nathamuni',
  /** The signature line — hero headline. */
  headline: 'Fear lives in one place only... in your Mind 🗿',
  /** Pipe-separated identity roles, shown under the headline. */
  roles: [
    'Chief AI Officer (CAIO)',
    'Freelancer',
    'Author',
    'Calisthenics',
    'Meditation',
    'Memer',
    'AI Architect',
    'Generalist',
  ],
  /** The mark that prefixes the roles line. */
  mark: '☬',
  /** One-line pitch used in hero + metadata. */
  promise:
    'Videos on discipline, calisthenics, and AI — tested on myself first. No endless scrolling: search them.',
  /** Short intro for the homepage About preview. */
  aboutShort:
    "I'm Nathamuni S R, a Tamil creator, AI researcher and author from Trichy. Self-taught since a childhood where school didn't come easy. I'm a Chief AI Officer (CAIO), and since November 2026 I work independently as a freelancer, AI researcher and consultant — studying how expert systems and AI can run inside small and mid-sized businesses without handing their data away. I test everything on myself first, before it becomes a video, a client recommendation or a line of code.",
  /** Intro paragraphs shown at the top of the about page, beside the portrait. */
  aboutLong: [
    "I'm Nathamuni S R — twenty-four, from Trichy, Tamil Nadu. On Instagram I'm @nathamuni_, where I post Tamil videos on calisthenics, discipline, everyday life and AI. I'm a Chief AI Officer (CAIO), and since November 2026 I've worked for myself: an AI researcher studying expert systems and AI for SMEs, an AI advisor to the people deciding where to use it, and a freelancer who builds what the research points to. Before that, nearly two years as a software engineer building AI-driven, offline-first systems.",
    "Off paper: the same kid who found school hard and decided to teach himself everything else instead. Nothing goes on this site, or into a recommendation, until it survives contact with my own life first. If it didn't hold up under me, it doesn't get taught to you.",
  ],
  /** "Now" status block — what Nathamuni is doing at present. Refresh when it changes. */
  now: {
    since: 'November 2026',
    heading: 'Now',
    roles: ['Chief AI Officer (CAIO)', 'Freelancer', 'AI Researcher', 'AI Consultant', 'AI Advisor'],
    summary:
      'Researching how expert systems and AI work for SMEs, advising owners on where AI is worth it (and where it is not), and taking on freelance builds.',
  },
  /** Used in metadata + JSON-LD. */
  jobTitle: 'Chief AI Officer (CAIO) & Freelance AI Consultant',
  metaDescription:
    'Official site of Nathamuni S R (@nathamuni_): Tamil creator, Chief AI Officer, AI freelancer and author from Trichy. Calisthenics, discipline and AI videos.',

  /**
   * Entity attributes for structured data. These disambiguate Nathamuni the
   * living creator/engineer from the historical Sri Vaishnava saint of the same
   * name — the single biggest lever for branded search. Every value is real.
   */
  disambiguation:
    'Present-day Tamil content creator, AI researcher and author from Trichy, India. Not the 9th–10th century Sri Vaishnava acharya Nathamuni (Nathamunigal), whose name he shares.',
  fullName: 'Nathamuni S R',
  alternateNames: ['Nathamuni S R', 'Nathamuni SR', 'Nathamuni Nathamuni', 'nathamuni_', 'நாதமுனி'],
  homeLocation: 'India',
  birthPlace: 'Tiruchirappalli, Tamil Nadu, India',
  nationality: 'Indian',
  alumniOf: 'Saranathan College of Engineering',
  knowsAbout: [
    'Artificial Intelligence',
    'Expert systems',
    'AI for small and mid-sized businesses',
    'AI consulting',
    'Offline-first AI',
    'On-device machine learning',
    'Calisthenics',
    'Discipline systems',
    'Meditation',
    'Software Engineering',
    'Local-first software',
  ],
  /**
   * Plain third-person answers, shown on /about. Search engines and AI assistants quote
   * short factual paragraphs, so each answer must stand on its own. Keep public/llms.txt
   * in step when a fact here changes.
   */
  faq: [
    {
      question: 'Who is Nathamuni?',
      answer:
        'Nathamuni S R is a Tamil content creator, AI researcher and author from Trichy (Tiruchirappalli), Tamil Nadu, India. He is known on Instagram as @nathamuni_, where he posts videos on calisthenics, discipline, everyday life and AI.',
    },
    {
      question: 'Is he the same person as the Vaishnava acharya Nathamuni?',
      answer:
        'No. Sri Nathamuni (Nathamunigal) was the 9th–10th century Sri Vaishnava acharya who compiled the Naalayira Divya Prabandham. Nathamuni S R is a present-day creator who shares the name.',
    },
    {
      question: 'What are his official accounts?',
      answer:
        'The official website is nathamuni.com. On Instagram he is @nathamuni_, on YouTube @nathamuniofficial, and on GitHub Nathamuni.',
    },
    {
      question: 'What does Nathamuni do for work?',
      answer:
        'He is a Chief AI Officer (CAIO) and a freelancer. Since November 2026 he has worked independently as an AI researcher, consultant and advisor for small and mid-sized businesses. Before that he spent nearly two years as a software engineer building offline-first AI systems.',
    },
    {
      question: 'What has Nathamuni written?',
      answer:
        'He is the author of The Silence That Haunts, a self-authored book first printed in November 2025. He also writes essays on the nathamuni.com blog.',
    },
  ],
  /** External profiles that reinforce the entity (sameAs in JSON-LD). */
  githubUrl: 'https://github.com/Nathamuni',
} as const

export function rolesLine(): string {
  return PROFILE.roles.join(' | ')
}
