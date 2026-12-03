import { useId, useRef, type PointerEvent } from 'react'
import { ArrowDown, Check, ChevronsLeftRight } from 'lucide-react'
import { lettering } from '../content/lettering'
import { profile } from '../content/profile'
import { selectedProjects } from '../content/projects'
import { Monogram } from './Monogram'
import { ResumeLink } from './ContactLinks'

const initialSplit = 76

function Imprint() {
  const id = useId()
  const plate = useRef<HTMLDivElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  function inspect(value: number) {
    const split = Math.max(0, Math.min(100, Math.round(value)))
    if (plate.current) {
      plate.current.dataset.inspected = ''
      plate.current.style.setProperty('--split', split + '%')
    }
    if (slider.current) {
      slider.current.value = String(split)
      slider.current.setAttribute('aria-valuetext', split + '% inked')
    }
  }
  function inspectAtPointer(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return
    const box = event.currentTarget.getBoundingClientRect()
    inspect(100 * (event.clientX - box.left) / box.width)
  }
  const shapes = lettering.map((word, i) =>
    <svg viewBox={word.viewBox} key={word.viewBox} aria-hidden="true" focusable="false">
      <use href={'#'+id+'-word-'+i}/>
    </svg>
  )
  return <div className="type-proof" ref={plate}>
    <svg className="proof-defs" aria-hidden="true" focusable="false">
      <defs>{lettering.map((word,i)=><path key={word.viewBox} id={id+'-word-'+i} d={word.d}/>)}
        <pattern id={id+'-hatch'} patternUnits="userSpaceOnUse" width="6" height="6">
          <rect width="6" height="6" fill="var(--draft-wash)"/>
          <path d="M-1 1L1 -1M0 6L6 0M5 7L7 5" stroke="var(--mark)" strokeWidth="1.1"/>
        </pattern>
      </defs>
    </svg>
    <div className="lettering-key" aria-hidden="true">
      <span>Lettering proof</span><span>Slide to inspect <ChevronsLeftRight size={13}/></span>
    </div>
    <div className="proof-drawing" onPointerDown={inspectAtPointer} onPointerMove={event=>{
      const hover = event.pointerType === 'mouse' && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches
      if (hover || event.buttons === 1) inspectAtPointer(event)
    }}>
      <h1 className="name-specimen"><span className="visually-hidden">{profile.name}</span>
        <span className="type-layer draft-layer" aria-hidden="true" style={{fill:'url(#'+id+'-hatch)'}}>{shapes}</span>
        <span className="type-layer ink-layer" aria-hidden="true">{shapes}</span>
      </h1>
      <span className="proof-register" aria-hidden="true"/>
    </div>
    <div className="proof-control" data-needs-js>
      <input ref={slider} type="range" min="0" max="100" defaultValue={initialSplit} aria-valuetext={initialSplit+'% inked'} aria-label="Compare drawn and inked lettering" onInput={event=>inspect(Number(event.currentTarget.value))}/>
      <span className="proof-handle" aria-hidden="true"><ChevronsLeftRight size={16}/></span>
    </div>
  </div>
}

interface ProjectProofSelection {
  selectedSlug: string
  onSelectProject: (slug: string) => void
}

function ProofIndex({ selectedSlug, onSelectProject }: ProjectProofSelection) {
  const current = selectedProjects.find(project => project.slug === selectedSlug)
  if (!current) return null
  const proof=current.proof ?? {input:current.question, method:current.technologies[0], result:current.summary}
  return <div className="proof-index">
    <div className="shell index-layout">
      <div className="index-pick"><span className="index-label">Project proof</span>
        <label className="index-choice" data-needs-js><span className="visually-hidden">Choose a project proof</span>
          <select value={selectedSlug} onChange={event => onSelectProject(event.target.value)}>
            {selectedProjects.map(project => <option value={project.slug} key={project.slug}>{project.title}</option>)}
          </select>
        </label><span className="static-proof-title">{current.title}</span>
      </div>
      <dl className="proof-route" aria-live="polite" aria-atomic="true">
        {[['Input',proof.input],['Method',proof.method],['Outcome',proof.result]].map(([label,value])=>
          <div key={label}><dt>{label}</dt><dd>{label==='Outcome'&&<Check size={15} aria-hidden="true"/>}{value}</dd></div>)}
      </dl>
      <a className="open-proof" href={'#'+current.slug} aria-label={'Explore study, '+current.title}>Explore study <ArrowDown size={15} aria-hidden="true"/></a>
    </div>
  </div>
}

export function ProofOpening(selection: ProjectProofSelection) {
  return <section id="home" className="proof-opening" aria-label="Introduction">
    <div className="shell proof-sheet">
      <div className="opening-meta">
        <div className="signed-by"><span className="sign-block"><Monogram small /></span><span>Software engineer<br/><b>Chennai, India</b></span></div>
        <a className="availability" href="#contact"><i aria-hidden="true"/>Open to internships</a>
      </div>
      <Imprint/>
      <div className="opening-foot">
        <p className="opening-bio"><strong>Computer Science student at SRMIST.</strong> I build distributed systems, AI applications and optimization engines.</p>
        <div className="opening-actions"><a className="work-cta" href="#projects">Selected work <ArrowDown size={17} aria-hidden="true"/></a>
          <div className="personal-links"><a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><ResumeLink/></div>
        </div>
      </div>
    </div>
    <ProofIndex {...selection} />
  </section>
}

