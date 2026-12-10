import { describe, expect, it } from 'vitest'
import { cleanPost, handlePatashala, patashalaCommand } from './patashala.mjs'

const good = {
  name: 'Sri Veda Pathashala', contact: 'Raman', role: 'Trustee', phone: '98765 43210', country: '91', town: 'Kumbakonam', district: 'Thanjavur', pincode: '612001',
  address: '1 North Street', students: '12', needs: ['  50 kg அரிசி  \nevery month ', ''], consent: true,
}

describe('cleanPost', () => {
  it('keeps the need text as written, apart from the ends, and drops empty boxes', () => {
    expect(cleanPost(good).post.needs).toEqual(['50 kg அரிசி  \nevery month'])
  })
  it.each([
    ['needs', { needs: [' '] }],
    ['phone', { phone: '12345' }],
    ['role', { role: 'King' }],
    ['officePhone', { officePhone: '12' }],
    ['district', { district: ' ' }],
    ['pincode', { pincode: '12' }],
    ['consent', { consent: false }],
    ['students', { students: '-2' }],
    ['students', { students: '' }],
    ['needs', { needs: ['x'.repeat(601)] }],
  ])('rejects a bad %s', (field, change) => {
    expect(cleanPost({ ...good, ...change }).field).toBe(field)
  })
})

describe('role Other', () => {
  it('stores what was typed', () => {
    expect(cleanPost({ ...good, role: 'Other', roleOther: ' Cook ' }).post.contact_role).toBe('Cook')
  })
  it('needs the text', () => {
    expect(cleanPost({ ...good, role: 'Other', roleOther: '' }).field).toBe('role')
  })
})

describe('guards', () => {
  it('refuses a cross-origin post', async () => {
    const req = new Request('https://nathamuni.com/api/patashala', {
      method: 'POST', headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, body: '{}',
    })
    expect((await handlePatashala(req, { DB: {} })).status).toBe(403)
  })
  it('does not treat prototype names as commands', async () => {
    expect(await patashalaCommand({ DB: {} }, 'constructor abc')).toMatch(/^Use:/)
  })
})
