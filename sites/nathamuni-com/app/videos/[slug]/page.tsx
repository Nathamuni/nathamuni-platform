import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllVideos, getVideoBySlug } from '@/lib/videos'
import { SITE_URL } from '@/lib/site'
import { personRef } from '@/lib/person'
import { videoSeoDescription, videoSeoTitle } from '@/lib/video-seo'
import { getTranscript } from '@/lib/transcripts'
import { VideoDetail } from '@/components/video/VideoDetail'

export function generateStaticParams() {
  return getAllVideos().map((video) => ({ slug: video.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const video = getVideoBySlug(slug)
  if (!video) return {}
  const topic = getTranscript(video)?.topic
  const title = videoSeoTitle(video, topic)
  const description = videoSeoDescription(video, topic)
  return {
    title,
    description,
    alternates: { canonical: `/videos/${video.id}` },
    openGraph: {
      type: 'article',
      url: `/videos/${video.id}`,
      title,
      description,
      images: video.thumbnail ? [{ url: video.thumbnail }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const video = getVideoBySlug(slug)
  if (!video) {
    notFound()
  }
  const related = getAllVideos()
    .filter((v) => v.category === video.category && v.id !== video.id)
    .slice(0, 4)

  const transcript = getTranscript(video)

  const videoJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: videoSeoTitle(video, transcript?.topic),
    description: videoSeoDescription(video, transcript?.topic),
    transcript: transcript?.english.join('\n\n'),
    thumbnailUrl: video.thumbnail ? `${SITE_URL}${video.thumbnail}` : undefined,
    // Google wants a time zone here; a bare date is reported as an invalid value.
    uploadDate: new Date(video.publishedAt ?? `${video.publishedDate}T00:00:00Z`).toISOString(),
    url: `${SITE_URL}/videos/${video.id}`,
    // embedUrl must be a player URL, not a page. It previously pointed at the Instagram
    // post page, which is not embeddable — so search engines had nothing playable.
    // Omitted entirely rather than falsified when there is no public YouTube copy.
    embedUrl:
      video.youtubeId && video.youtubeStatus === 'public'
        ? `https://www.youtube-nocookie.com/embed/${video.youtubeId}`
        : undefined,
    // No contentUrl: it must point at the media file itself, not a watch page. There is
    // no direct media URL here, so it is omitted rather than filled with a page URL.
    genre: video.category,
    keywords: video.tags.join(', '),
    author: personRef,
  }

  return (
    <>
      {/* Photo posts live in the same library but are not videos. */}
      {video.mediaType !== 'post' && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <VideoDetail video={video} related={related} transcript={transcript} />
    </>
  )
}
