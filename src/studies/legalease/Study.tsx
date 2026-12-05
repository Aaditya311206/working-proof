import { useState } from 'react'
import type { DocumentFixture } from './Reading'

export default function Study({ fixture }: { fixture: DocumentFixture }) {
  const [mode, setMode] = useState<'pdf' | 'image'>('pdf')
  const [clause, setClause] = useState(0)
  return <>
    <fieldset className="choice-row"><legend>Extraction method</legend><div className="segments">
      <label><input type="radio" name="extraction" checked={mode === 'pdf'} onChange={() => setMode('pdf')} />Text PDF</label>
      <label><input type="radio" name="extraction" checked={mode === 'image'} onChange={() => setMode('image')} />Image</label>
    </div></fieldset>
    <p className="document-pipeline" role="status">{fixture.extraction[mode]} → structured Gemini clause output</p>
    <div className="document-spread">
      <ol className="document-lines">{fixture.clauses.map((item, i) => <li key={item.quote}>
        <button type="button" aria-pressed={clause === i} aria-describedby={'clause-note-' + i} onClick={() => setClause(i)}>
          <span className="mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span>“{item.quote}”</span>
        </button>
        <p className="clause-inline" id={'clause-note-' + i} data-selected={clause === i}>{item.note}</p>
      </li>)}</ol>
      <aside className="clause-aside" aria-label="Margin annotation"><div className="changed" key={clause}>
        <p className="mono">Line {String(clause + 1).padStart(2, '0')}</p><p>{fixture.clauses[clause].note}</p>
      </div></aside>
    </div>
    <output className="visually-hidden" aria-live="polite">Line {clause + 1}. {fixture.clauses[clause].note}</output>
  </>
}
