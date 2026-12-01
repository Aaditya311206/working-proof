import { priorityScore } from './fixture'
import type { echoFixture, EchoSample } from './fixture'

export type FeedbackFixture = typeof echoFixture
type Stage = FeedbackFixture['stages'][number]['id']

export function StageNote({ fixture, sample, id }: { fixture: FeedbackFixture; sample: EchoSample; id: Stage }) {
  const report = fixture.samples[sample]
  switch (id) {
    case 'incoming': return <><span className="mono">{report.location}</span><blockquote>{report.raw}</blockquote></>
    case 'redaction': return <blockquote>{report.approved ? <>The library Wi-Fi drops. Email <mark>[EMAIL]</mark>.</> : report.redacted}</blockquote>
    case 'moderation': return <><strong className={report.approved ? 'teal-text' : 'red-text'}>{report.approved ? 'Approved' : 'Pending review'}</strong><p>{report.approved ? 'Eligible for issue linking.' : 'Repeated promotional message.'}</p></>
    case 'sentiment': return <>{report.approved && <blockquote><mark>Wi-Fi drops</mark></blockquote>}<p>{report.aspect}</p></>
    case 'clustering': return report.approved ? <ul className="cluster-notes"><li><strong>Eligible match</strong> · Central Library connectivity</li><li>Outside this group · Workshop building connectivity</li></ul> : <strong className="red-text">Awaiting review</strong>
    case 'insight': return report.approved ? <><p>Three recent negative reports and one older negative report, at high urgency.</p><p className="mono priority-equation">(3 + 0.5) × 1 × 2 = <strong>{priorityScore.toFixed(1)}</strong></p><a href="#application">See the application dashboard</a></> : <strong className="red-text">Awaiting review</strong>
  }
}

export function EchoReading({ fixture }: { fixture: FeedbackFixture }) {
  return <><ol className="echo-reading">{fixture.stages.map(stage => <li key={stage.id}><h3 id={'echo-' + stage.id}>{stage.title}</h3><p>{stage.explanation}</p><div className="echo-note"><StageNote fixture={fixture} sample="library" id={stage.id} /></div></li>)}</ol>
    <p><strong>Held for review.</strong> A repeated promotional message can have recorded analysis while issue linking and priority remain on hold.</p></>
}
