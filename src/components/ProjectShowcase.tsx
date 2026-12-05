import { useId, useState } from 'react'
import { ArrowRight, GitBranch, Play, RotateCcw, TextQuote } from 'lucide-react'
import { presentation } from '../content/presentation'
import type { Project, Study } from '../content/types'
import { projectPath } from '../routes'
import { AssignmentDiagram } from '../studies/allotiq/AssignmentDiagram'
import { solverNames } from '../studies/allotiq/replay'
import type { AllocationFixture, Solver } from '../studies/allotiq/replay'
import { priorityScore } from '../studies/echo/fixture'
import { EvidenceFigure } from './EvidenceFigure'
import { ExternalLink } from './ContactLinks'
import { AllocatorPlate } from './AllocatorPlate'
import { ArchitectureTrace } from './ArchitectureTrace'

function AllocationPreview({ fixture }: { fixture: AllocationFixture }) {
  const [solver, setSolver] = useState<Solver>('fcfs')
  const groupName = useId()
  const result = fixture.solvers[solver]
  return <div className="mini-study receipt allocation-mini">
    <div className="bench-heading receipt-head"><h4 className="eyebrow"><GitBranch aria-hidden="true" size={14} />Compare solvers</h4><span className="bench-note tag quiet">Fixture replay</span></div>
    <div className="receipt-body">
    <fieldset className="solver-switch" data-needs-js>
      <legend className="visually-hidden">Preview allocation method</legend>
      {(Object.keys(solverNames) as Solver[]).map(key => <label key={key}><input type="radio" name={groupName} checked={solver === key} onChange={() => setSolver(key)} /><span>{solverNames[key]}</span></label>)}
    </fieldset>
    <AssignmentDiagram key={solver} fixture={fixture} assignments={result.rooms} compact />
    <p className="mini-readout" aria-live="polite"><strong>{result.placed} of {fixture.requests.length} bookings placed.</strong>
      <span className="visually-hidden">{fixture.requests.map((request, i) => request.label + ' — ' + (result.rooms[i] ? 'Room ' + result.rooms[i] : 'unplaced')).join('. ')}</span>
    </p>
  </div></div>
}

function EchoPreview({ fixture }: { fixture: Extract<Study, {kind:'feedback'}>['fixture'] }) {
  const [stage, setStage] = useState(0)
  const sample = fixture.samples.library
  const [redactedStart, redactedEnd] = sample.redacted.split('[EMAIL]')
  return <div className="mini-study receipt echo-mini">
    <div className="bench-heading receipt-head"><h4 className="eyebrow">Trace a report</h4><span className="bench-note tag quiet">Sample pipeline</span></div>
    <div className="receipt-body">
    <svg className="signal-wave" viewBox="0 0 520 112" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({length:15},(_,r)=>{
        const y=32+r*3
        const bend=(r-7)*2+stage*5
        return <path key={r} d={`M0 ${y} C70 ${y},74 ${y+13},106 ${y+7} S176 ${y-28+bend},215 ${y+5} S274 ${y+37-bend},312 ${y-4} S365 ${y-22+bend},408 ${y+1} S471 ${y-10},520 ${y}`}/>
      })}
    </svg>
    <ol className="signal-track" aria-label="Selected pipeline stages">{['Intake', 'Redaction', 'Priority'].map((label, i) => <li key={label} aria-current={stage === i ? 'step' : undefined} data-complete={stage >= i}>{label}</li>)}</ol>
    <div className="signal-output" aria-live="polite" aria-atomic="true">
      {stage === 0 && <p>{sample.raw}</p>}
      {stage === 1 && <p>{redactedStart}<mark>[EMAIL]</mark>{redactedEnd}</p>}
      {stage === 2 && <p><strong>{priorityScore.toFixed(1)}</strong> Sample issue priority after clustering.</p>}
    </div>
    <button className="bench-action" type="button" data-needs-js onClick={() => setStage((stage + 1) % 3)}>{stage === 2 ? <RotateCcw size={14} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}{['Redact email', 'Trace to priority', 'Replay report'][stage]}</button>
  </div></div>
}

function ClausePreview({ fixture }: { fixture: Extract<Study, {kind:'document'}>['fixture'] }) {
  const [cue, setCue] = useState(0)
  const line = Math.floor(cue/2)
  const clause = fixture.clauses[line]
  return <div className="mini-study receipt clause-mini">
    <div className="bench-heading receipt-head"><h4 className="eyebrow"><TextQuote size={14} aria-hidden="true" />Screening room</h4><span className="bench-note tag quiet">Sample agreement</span></div>
    <div className="receipt-body">
    <label className="clause-picker" data-needs-js>Source clause<select value={line} onChange={event => setCue(Number(event.target.value)*2)}>{fixture.clauses.map((item, i) => <option key={item.quote} value={i}>{item.topic}</option>)}</select></label>
    <div className="clause-pair" data-focus={cue%2?'note':'source'} aria-live="polite" aria-atomic="true">
      <blockquote>“{clause.quote}”</blockquote>
      <p><span className="clause-tag">Reading</span>{clause.note}</p>
    </div>
    <label className="film-seek" data-needs-js><span>Seek study cue</span><input type="range" min={0} max={fixture.clauses.length*2-1} value={cue} aria-valuetext={clause.topic+', '+(cue%2?'annotation':'source quotation')} onChange={e=>setCue(Number(e.target.value))}/><span>{cue+1} / {fixture.clauses.length*2}</span></label>
  </div></div>
}

export function ProjectShowcase({ project, number, field = 'ground' }: { project: Project; number: number; field?: 'ground' | 'block' | 'paper' }) {
  const { study } = project
  const info = presentation[study.kind]
  const image = project.evidence.find(item => item.kind === 'screenshot')
  const CustomDemo = project.demo
  const bench = <div className="chapter-bench">
    {CustomDemo ? <CustomDemo project={project}/> : <>
    {study.kind === 'allocation' && <AllocationPreview fixture={study.fixture} />}
    {study.kind === 'feedback' && <EchoPreview fixture={study.fixture} />}
    {study.kind === 'document' && <ClausePreview fixture={study.fixture} />}
    {project.architecture ? <ArchitectureTrace architecture={project.architecture} /> : study.kind === 'static' && <p>{study.reading}</p>}
    </>}
  </div>
  const media = study.kind === 'allocation' || image
  const label = study.kind === 'static' ? project.categories[0] : info.field
  return <article id={project.slug} tabIndex={-1} aria-labelledby={project.slug + '-title'} data-rise className={'work-preview field-' + field + ' preview-' + study.kind + ' case-' + project.slug + (project.architecture?' has-architecture':'') + (!image?' without-capture':'')}>
    <div className="shell chapter-grid">
      <div className="chapter-copy">
        <header className="chapter-heading">
          <span className="chapter-number" aria-hidden="true">{String(number).padStart(2, '0')}</span>
          <h3 id={project.slug + '-title'}><a href={projectPath(project.slug)}>{project.title}</a></h3>
          <p className="chapter-question accent-line">{project.question}</p>
          <p className="chapter-credit">{project.personalContribution}</p>
          <ul className="chapter-stack" aria-label="Technologies"><li className="chapter-field">{label}</li>{project.technologies.slice(0, 4).map(item => <li key={item}>{item}</li>)}</ul>
        </header>
        {media && bench}
        <div className="chapter-links action-list">
          <a className="solid-link button-primary" href={projectPath(project.slug)} aria-label={'Read case study, ' + project.title}><span className="button-label">Read case study</span><span className="button-disc"><ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></span></a>
          {project.sourceUrl && <ExternalLink href={project.sourceUrl}>Source code</ExternalLink>}{project.liveUrl && <ExternalLink href={project.liveUrl}>Live site</ExternalLink>}{project.status==='Local project' && <span className="chapter-status">{project.status}{project.sourceName && ' · '+project.sourceName}</span>}
        </div>
      </div>
      <div className="chapter-media" data-lift>
        {study.kind === 'allocation' && <AllocatorPlate />}
        {image && <div className="chapter-visual"><EvidenceFigure image={image} title={info.capture} host={new URL(project.liveUrl ?? image.url).hostname} diagram={study.kind} /></div>}
        {!media && bench}
      </div>
    </div>
  </article>
}
