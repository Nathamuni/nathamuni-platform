import { describe, expect, it } from 'vitest'
import { pickUrls } from './indexnow.mjs'

const xml = `<urlset>
<url><loc>https://nathamuni.com/new</loc><lastmod>2026-12-25</lastmod></url>
<url><loc>https://nathamuni.com/old</loc><lastmod>2026-01-01</lastmod></url>
<url><loc>https://nathamuni.com/undated</loc></url>
</urlset>`
const now = Date.parse('2026-12-26')

describe('pickUrls', () => {
  it('sends only recently dated pages by default', () => {
    expect(pickUrls(xml, { now })).toEqual(['https://nathamuni.com/new'])
  })
  it('sends everything with all', () => {
    expect(pickUrls(xml, { all: true, now })).toHaveLength(3)
  })
})
