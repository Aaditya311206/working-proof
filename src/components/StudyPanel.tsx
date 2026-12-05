import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Study } from '../content/types'
import { AllocationReading } from '../studies/allotiq/Reading'
import { EchoReading } from '../studies/echo/Reading'
import { DocumentReading } from '../studies/legalease/Reading'

const loaders = {
  allocation: async (fixture: Extract<Study, {kind: 'allocation'}>['fixture']) => { const { default: Demo } = await import('../studies/allotiq/Study'); return <Demo fixture={fixture} /> },
  feedback: async (fixture: Extract<Study, {kind: 'feedback'}>['fixture']) => { const { default: Demo } = await import('../studies/echo/Study'); return <Demo fixture={fixture} /> },
  document: async (fixture: Extract<Study, {kind: 'document'}>['fixture']) => { const { default: Demo } = await import('../studies/legalease/Study'); return <Demo fixture={fixture} /> },
}

function load(study: Exclude<Study, {kind: 'static'}>) {
  switch (study.kind) {
    case 'allocation': return loaders.allocation(study.fixture)
    case 'feedback': return loaders.feedback(study.fixture)
    case 'document': return loaders.document(study.fixture)
  }
}

function StaticReading({ study }: {study: Study}) {
  switch (study.kind) {
    case 'allocation': return <AllocationReading fixture={study.fixture} />
    case 'feedback': return <EchoReading fixture={study.fixture} />
    case 'document': return <DocumentReading fixture={study.fixture} />
    case 'static': return <p>{study.reading}</p>
  }
}

const labels = {
  allocation: 'Test-fixture replay · Three rooms, Thursday 16:00–18:00',
  feedback: 'Concept demo · Illustrative campus reports',
  document: 'Concept demo · Illustrative agreement',
  static: 'Study',
}

export function StudyPanel({ study }: { study: Study }) {
  const [demo, setDemo] = useState<ReactNode>(null)
  const [failed, setFailed] = useState(false)
  const [retryMessage, setRetryMessage] = useState('')
  const [ready, setReady] = useState(false)
  const root = useRef<HTMLElement>(null)
  const startRef = useRef<() => void>(() => {})
  const focusAfterLoad = useRef(false)
  useEffect(() => {
    if (study.kind === 'static' || !root.current) return
    let alive = true
    let started = false
    const start = () => {
      if (started) return
      started = true
      observer.disconnect()
      void load(study).then(value => { if (alive) setDemo(value) }).catch(() => { if (alive) setFailed(true) })
    }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) start() }, { rootMargin: '120% 0px' })
    observer.observe(root.current)
    startRef.current = start
    setReady(true)
    return () => { alive = false; observer.disconnect(); startRef.current = () => {} }
  }, [study])
  useEffect(() => {
    if ((demo || failed) && focusAfterLoad.current) {
      root.current?.querySelector<HTMLElement>(failed ? '.retry-study' : 'input, select, button')?.focus({ preventScroll: true })
      focusAfterLoad.current = false
    }
  }, [demo, failed])
  return <section className={'study-panel study-' + study.kind} id="study" tabIndex={-1} ref={root} aria-labelledby="study-label">
    <h2 className="mono study-label" id="study-label">{labels[study.kind]}</h2>
    {demo ?? <StaticReading study={study} />}
    {ready && !demo && !failed && <button className="quiet-button" type="button" onClick={() => { focusAfterLoad.current = true; startRef.current() }}>Load interactive study</button>}
    {failed && <><button className="quiet-button retry-study" type="button" onClick={() => {
      if (!navigator.onLine) {
        setRetryMessage('Reconnect to load the interactive study.')
        return
      }
      // Start a fresh document after a failed module fetch, which browsers may cache.
      history.replaceState(null, '', '#study')
      location.reload()
    }}>Retry interactive study</button><p role="status">{retryMessage}</p></>}
  </section>
}
