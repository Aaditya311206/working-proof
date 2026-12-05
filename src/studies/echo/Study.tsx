import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { StageNote } from './Reading'
import type { FeedbackFixture } from './Reading'
import type { EchoSample } from './fixture'

export default function Study({ fixture }: { fixture: FeedbackFixture }) {
  const [sample, setSample] = useState<EchoSample>('library')
  const [active, setActive] = useState(0)
  const headings = useRef<Array<HTMLHeadingElement | null>>([])
  const rows = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const desktop = matchMedia('(min-width: 1080px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    const update = () => {
      frame = 0
      if (!desktop.matches || !rows.current) return
      const threshold = window.innerHeight * .42
      const area = rows.current.getBoundingClientRect()
      if (area.top > threshold || area.bottom < threshold) return
      let current = 0
      headings.current.forEach((heading, index) => { if (heading && heading.getBoundingClientRect().top <= threshold) current = index })
      setActive(current)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    desktop.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      desktop.removeEventListener('change', schedule)
    }
  }, [])
  const go = (index: number, event?: MouseEvent) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return
    event?.preventDefault()
    const heading = headings.current[index]
    if (!heading) return
    setActive(index)
    heading.focus({ preventScroll: true })
    const top = heading.getBoundingClientRect().top + window.scrollY - window.innerHeight * .39
    window.scrollTo({ top, behavior: 'instant' })
    history.replaceState(null, '', '#echo-' + fixture.stages[index].id)
  }
  return <>
    <fieldset className="choice-row"><legend>Sample report</legend><div className="segments">
      {(Object.keys(fixture.samples) as EchoSample[]).map(key => <label key={key}><input type="radio" name="sample" checked={key === sample} onChange={() => setSample(key)} />{fixture.samples[key].label}</label>)}
    </div></fieldset>
    <nav className="step-links" aria-label="Feedback stages">
      {fixture.stages.map((stage, i) => <a href={'#echo-' + stage.id} key={stage.id} aria-current={active === i ? 'step' : undefined} onClick={event => go(i, event)}>{stage.title}</a>)}
    </nav>
    <div className="echo-spread">
      <ol className="echo-reading" ref={rows}>{fixture.stages.map((stage, i) => <li key={stage.id} data-current={active === i}>
        <h3 id={'echo-' + stage.id} tabIndex={-1} ref={element => { headings.current[i] = element }}>{stage.title}</h3>
        <p>{stage.explanation}</p><div className="echo-inline echo-note"><StageNote fixture={fixture} sample={sample} id={stage.id} /></div>
      </li>)}</ol>
      <aside className="echo-sticky echo-note" aria-label="Current report stage">
        <div key={fixture.stages[active].id + sample} className="changed"><p className="mono">{fixture.samples[sample].label} / {fixture.stages[active].title}</p>
          <StageNote fixture={fixture} sample={sample} id={fixture.stages[active].id} />
        </div>
      </aside>
    </div>
    <div className="step-actions"><button type="button" className="quiet-button" disabled={active === 0} onClick={() => go(active - 1)}>Previous stage</button>
      <button type="button" className="quiet-button" disabled={active === fixture.stages.length - 1} onClick={() => go(active + 1)}>Next stage</button></div>
  </>
}
