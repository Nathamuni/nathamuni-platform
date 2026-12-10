import type { Metadata } from 'next'
import Link from 'next/link'
import { PostForm } from '@/components/patashala/PostForm'

export const metadata: Metadata = {
  title: 'Post your pathashala needs',
  description: 'List what your pathashala needs so people can help. No login.',
  alternates: { canonical: '/patashala/post' },
}

export default function PostPage() {
  return (
    <section className="section pt-narrow">
      <Link href="/patashala" className="pt-back">← All pathashalas</Link>
      <h1 className="pt-title">Post your needs</h1>
      <p className="pt-meta">No login. It appears on the site as soon as you post.</p>
      <PostForm />
    </section>
  )
}
