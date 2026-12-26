import type { Metadata, Viewport } from 'next'
import { Outfit, Inter } from 'next/font/google'
import { Nav } from '@/components/layout/Nav'
import { ScrollReveal } from '@/components/fx/ScrollReveal'
import { ScrollProgress } from '@/components/fx/ScrollProgress'
import { Companion } from '@/components/fx/Companion'
import { StylePicker } from '@/components/layout/StylePicker'
import { SiteBackdrop } from '@/components/layout/SiteBackdrop'
import { ALT_BG_IDS, ALT_MOTION_IDS, ALT_THEME_IDS } from '@/lib/themes'
import { BackToTop } from '@/components/fx/BackToTop'
import { Footer } from '@/components/layout/Footer'
import { AuthProvider } from '@/components/account/AuthProvider'
import { AccountWidget } from '@/components/account/AccountWidget'
import { SaveNudgeHost } from '@/components/account/SaveNudge'
import { SITE_URL } from '@/lib/site'
import { PROFILE } from '@/lib/profile'
import { PERSON_ID, personJsonLd } from '@/lib/person'
import './globals.css'

const outfit = Outfit({
  subsets: ['latin'],
  // 300 dropped — nothing requests it (no font-light, no font-weight:300 anywhere).
  // 800 IS used, by four session components, so it stays.
  weight: ['400', '600', '800'],
  variable: '--font-outfit',
})
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-inter',
})

const defaultTitle = `${PROFILE.name} (@nathamuni_) — Tamil Creator, Calisthenics & AI`

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: defaultTitle,
    template: `%s — ${PROFILE.name}`,
  },
  description: PROFILE.metaDescription,
  openGraph: {
    type: 'website',
    siteName: PROFILE.name,
    // No title, description or url here: every page inherits this object, so setting them
    // made each shared link look like the homepage. Next fills them from the page's own.
    images: [{ url: '/images/generated/og-banner.jpg', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/generated/og-banner.jpg'],
  },
  alternates: {
    canonical: '/',
    // Makes /feed.xml discoverable to readers and crawlers via <link rel="alternate">.
    types: {
      'application/rss+xml': [{ url: '/feed.xml', title: `${PROFILE.name} — posts and videos` }],
    },
  },
}

export const viewport: Viewport = {
  themeColor: '#07070c',
}

// A distinct WebSite node enables the sitelinks search box and names the site
// entity, so a branded query can surface the site's own search.
const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: SITE_URL,
  name: PROFILE.name,
  description: PROFILE.metaDescription,
  publisher: { '@id': PERSON_ID },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/videos?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
}

/**
 * Applies the saved colour theme, hero motion and background design before first paint,
 * so there is no flash of the default look. The allow-lists come from lib/themes.ts, so a
 * new theme cannot be added there and forgotten here; values outside them are ignored,
 * and storage can throw (private windows), hence the try/catch.
 */
const STYLE_INIT = `try{var d=document.documentElement,g=function(k){return localStorage.getItem(k)},t=g('nm-theme'),m=g('nm-motion'),b=g('nm-bg');if(/^(${ALT_THEME_IDS.join('|')})$/.test(t))d.setAttribute('data-theme',t);if(/^(${ALT_MOTION_IDS.join('|')})$/.test(m))d.setAttribute('data-motion',m);if(/^(${ALT_BG_IDS.join('|')})$/.test(b))d.setAttribute('data-bg',b)}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...personJsonLd }) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script id="nm-style-init" dangerouslySetInnerHTML={{ __html: STYLE_INIT }} />
        <SiteBackdrop />
        <AuthProvider>
          <Nav />
          <ScrollReveal />
          <ScrollProgress />
          <main>{children}</main>
          <Footer />
          <Companion />
          <StylePicker />
          <AccountWidget />
          <SaveNudgeHost />
          <BackToTop />
        </AuthProvider>
        {/* Cloudflare Web Analytics: cookieless, no consent banner needed, free and
            unlimited — so the footer's "no trackers" claim stays literally true.
            Inert until NEXT_PUBLIC_CF_BEACON_TOKEN is set (Cloudflare dashboard →
            Web Analytics → the token in its snippet), so nothing ships to visitors
            and no request is made while it is unset. */}
        {process.env.NEXT_PUBLIC_CF_BEACON_TOKEN && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({
              token: process.env.NEXT_PUBLIC_CF_BEACON_TOKEN,
            })}
          />
        )}
      </body>
    </html>
  )
}
