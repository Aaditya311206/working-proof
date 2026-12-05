import type { CSSProperties } from 'react'

// A figure set on reels: each digit rolls a full turn and stops on its value once the
// tally is in view. The figure itself is plain text for assistive tech.
export function Odometer({ value }: { value: string }) {
  return <>
    <span className="visually-hidden">{value}</span>
    <span className="odometer" aria-hidden="true">{[...value].map((c, i) => /\d/.test(c)
      ? <span className="reel" key={i} style={{ '--d': Number(c), '--k': i } as CSSProperties}><span>{[...'01234567890123456789'].map((n, j) => <span key={j}>{n}</span>)}</span></span>
      : <span className="reel-mark" key={i}>{c}</span>)}</span>
  </>
}
