import Link from 'next/link'
import { PROFILE } from '@/lib/profile'
import { SocialButtons } from './SocialButtons'

interface FooterLink {
  href: string
  label: string
}

const EXPLORE_LINKS: FooterLink[] = [
  { href: '/', label: 'Home' },
  { href: '/feed', label: 'Feed' },
  { href: '/videos', label: 'Videos' },
  { href: '/moments', label: 'Moments' },
  { href: '/courses', label: 'Courses' },
  { href: '/sessions', label: 'Sessions' },
]

const READ_LINKS: FooterLink[] = [
  { href: '/blog', label: 'Blog' },
  { href: '/books', label: 'Books' },
  { href: '/journey', label: 'Journey' },
  { href: '/about', label: 'About' },
]

const MORE_LINKS: FooterLink[] = [
  { href: '/projects', label: 'Projects' },
  { href: '/stats', label: 'Stats' },
  { href: '/patashala', label: 'Pathashala needs' },
  { href: '/ask', label: 'Ask' },
  { href: '/privacy', label: 'Privacy' },
]

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div className="site-footer-col">
      {/* h2, not h3: these are the top-level groupings inside the footer landmark.
          As h3 they made any page whose content has no h2 (e.g. /moments) jump
          h1 -> h3, which axe reports as a heading-order violation site-wide. */}
      <h2 className="site-footer-col-title">{title}</h2>
      <ul className="site-footer-col-links">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="site-footer" data-testid="site-footer">
      <div className="site-footer-top">
        <div className="site-footer-brand">
          <p className="site-footer-brand-name">
            <span aria-hidden="true">{PROFILE.mark}</span> {PROFILE.name}
          </p>
          <p className="site-footer-tagline">{PROFILE.headline}</p>
        </div>

        <nav className="site-footer-nav" aria-label="Footer">
          <FooterColumn title="Explore" links={EXPLORE_LINKS} />
          <FooterColumn title="Read" links={READ_LINKS} />
          <FooterColumn title="More" links={MORE_LINKS} />
        </nav>
      </div>

      <div className="site-footer-bottom">
        <SocialButtons />
        {/* "No servers" was untrue: the site runs a Cloudflare Worker with KV and
            Workers AI behind /api/*. No-trackers still holds — nothing analytics-like
            is loaded. */}
        {/* Page views are counted with Cloudflare Web Analytics, which is cookieless and
            does not follow visitors between sites — but it is still measurement, so this
            no longer claims a blanket "no trackers". */}
        <p className="site-footer-note">No ads. No cookies. Built to be searched.</p>
        <p className="site-footer-copy">&copy; {PROFILE.name}. All rights reserved.</p>
      </div>
    </footer>
  )
}
