import postsData from './posts.json'

export interface PostReference {
  label: string
  url: string
}

export interface PostPhoto {
  src: string
  width: number
  height: number
  alt: string
  caption: string
  /** The `## ` heading this photo is shown above. */
  beforeHeading: string
}

export interface Post {
  slug: string
  title: string
  excerpt: string
  category: string
  tags: string[]
  publishedDate: string
  /** A `note` is a short post (250-600 words); everything else is a full essay. */
  kind?: 'note'
  relatedVideoId?: string
  /** Paragraphs split by blank lines; `## ` starts a heading; `[text](https://…)` is a link. */
  body: string
  photos?: PostPhoto[]
  references?: PostReference[]
  readingMinutes?: number
}

export function getAllPosts(): Post[] {
  return (postsData as Post[]).slice().sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug)
}

/** Falls back to a ~200-wpm estimate when a post doesn't carry an explicit readingMinutes value. */
export function getReadingMinutes(post: Post): number {
  if (post.readingMinutes) return post.readingMinutes
  const words = post.body.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 200))
}
