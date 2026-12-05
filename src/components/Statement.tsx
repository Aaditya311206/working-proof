// "i build …" on a slot reel. With motion the section pins and the reel rolls one
// word per scroll step; without it the four words sit as a stack of stickers.
const words = [
  ['distributed systems', 'accent'],
  ['optimisation engines', 'paper'],
  ['AI applications', 'block'],
  ['proofs you can run', 'outline'],
] as const

export function Statement() {
  return <div className="statement">
    <p className="visually-hidden">I build distributed systems, optimisation engines, AI applications and proofs you can run.</p>
    <div className="statement-stage" aria-hidden="true">
      <p className="statement-lead">i build</p>
      <div className="statement-window"><ul className="statement-reel">{words.map(([word, tone]) => <li key={word} data-tone={tone}><span>{word}</span></li>)}</ul></div>
      <p className="statement-count"><span className="statement-now">01</span>/{String(words.length).padStart(2, '0')}<span className="statement-qed">∎</span></p>
    </div>
  </div>
}
