export function Badge({ verified }: { verified: boolean }) {
  return (
    <span className={verified ? 'pt-badge is-verified' : 'pt-badge'}>
      {verified ? '✓ Verified' : 'Not yet verified'}
    </span>
  )
}
