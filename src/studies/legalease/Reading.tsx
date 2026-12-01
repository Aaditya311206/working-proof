import type { documentFixture } from './fixture'

export type DocumentFixture = typeof documentFixture

export function DocumentReading({ fixture }: { fixture: DocumentFixture }) {
  return <><p className="document-pipeline">{fixture.extraction.pdf} / {fixture.extraction.image} → structured Gemini clause output</p>
    <ol className="document-reading">{fixture.clauses.map(item => <li key={item.quote}><blockquote>“{item.quote}”</blockquote><p>{item.note}</p></li>)}</ol></>
}
