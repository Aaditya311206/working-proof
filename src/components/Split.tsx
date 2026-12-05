import type { CSSProperties, ReactNode } from 'react'

// Draws text one character at a time so a headline can rise from under its own line.
// The characters are painted by CSS (::before), so the heading's text stays exactly
// what the visually hidden copy says.
export function Split({ lines, start = 0, className = 'split' }: { lines: string[]; start?: number; className?: string }) {
  let index = start
  return <span className={className} aria-hidden="true">
    {lines.map((line, l) => <span className="split-line" key={l}>
      {line.split(' ').map((word, w, words) => <span key={w}>
        <span className="split-word">{Array.from(word).map((c, k) => <span className="ch" data-c={c} key={k} style={{ '--i': index++ } as CSSProperties} />)}</span>
        {w < words.length - 1 && ' '}
      </span>)}
    </span>)}
  </span>
}

// A two-part headline: heavy lowercase lead, then the wide Syne accent line.
export function Headline({ as: Tag = 'h2', id, lead, accent, className }: { as?: 'h1' | 'h2'; id?: string; lead: string; accent?: string; className?: string }): ReactNode {
  return <Tag id={id} className={className}>
    <span className="visually-hidden">{lead}{accent ? ' ' + accent : ''}</span>
    <Split lines={[lead]} />
    {accent && <em><Split lines={[accent]} start={lead.length} /></em>}
  </Tag>
}
