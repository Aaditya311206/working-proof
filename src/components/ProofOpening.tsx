import { useId } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { profile } from '../content/profile'
import { selectedProjects } from '../content/projects'
import { presentation } from '../content/presentation'
import { ResumeLink } from './ContactLinks'
import { HeroStickers } from './HeroStickers'
import { Split } from './Split'

interface ProjectProofSelection {
  selectedSlug: string
  onSelectProject: (slug: string) => void
}

// The hero object: each selected project written out as a short proof on paper.
// Given, method, therefore, and a stamp when it holds.
function ProofCard({ selectedSlug, onSelectProject }: ProjectProofSelection) {
  const group = useId()
  const index = Math.max(0, selectedProjects.findIndex(project => project.slug === selectedSlug))
  const current = selectedProjects[index]
  if (!current) return null
  const proof = current.proof ?? { input: current.question, method: current.technologies[0], result: current.summary }
  const field = current.study.kind === 'static' ? current.categories[0] : presentation[current.study.kind].field
  return <aside className="proof-card field-paper receipt" aria-label="Project proofs">
    <div className="receipt-head">
      <span className="proof-count"><span className="visually-hidden">Proof </span>{String(index + 1).padStart(2, '0')}<span aria-hidden="true">/</span><span className="visually-hidden"> of </span>{String(selectedProjects.length).padStart(2, '0')}</span>
      <span className="tag quiet">{field}</span>
    </div>
    <div className="receipt-body">
      <fieldset className="proof-tabs" data-needs-js>
        <legend className="visually-hidden">Choose a project proof</legend>
        {selectedProjects.map(project => <label key={project.slug}>
          <input type="radio" name={group} value={project.slug} checked={project.slug === current.slug} onChange={() => onSelectProject(project.slug)} />
          <span>{project.title}</span>
        </label>)}
      </fieldset>
      <p className="static-proof-title">{current.title}</p>
      <dl className="proof-lines" aria-live="polite" aria-atomic="true" key={current.slug}>
        <div><dt>Given</dt><dd>{proof.input}</dd></div>
        <div><dt>Method</dt><dd>{proof.method}</dd></div>
        <div className="therefore"><dt><span aria-hidden="true">∴</span><span className="visually-hidden">Therefore</span></dt><dd>{proof.result}</dd></div>
      </dl>
      <div className="proof-foot">
        <a className="open-proof" href={'#' + current.slug} aria-label={'Explore study, ' + current.title}>Explore the study <ArrowDown size={16} strokeWidth={2} aria-hidden="true" /></a>
        <span className="qed" key={current.slug} aria-hidden="true">∎</span>
      </div>
    </div>
  </aside>
}

export function ProofOpening(selection: ProjectProofSelection) {
  return <section id="home" className="proof-opening" aria-label="Introduction">
    <div className="shell opening-grid">
      <HeroStickers />
      <h1 className="hero-name"><span className="visually-hidden">{profile.name}</span><Split lines={['aaditya', 'srivastava']} /></h1>
      <div className="opening-foot">
        <p className="hero-accent"><span className="sticker">shows the working.</span></p>
        <p className="opening-bio">Software engineer and Computer Science student at SRMIST, Chennai. I build distributed systems, AI applications and optimisation engines. Each project below comes with something to try and the source to check it against.</p>
        <div className="opening-actions">
          <a className="work-cta button-primary" href="#projects"><span className="button-label">See selected work</span><span className="button-disc"><ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></span></a>
          <div className="personal-links"><a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><ResumeLink /></div>
        </div>
      </div>
      <div className="proof-stack"><ProofCard {...selection} /></div>
    </div>
  </section>
}
