import { ArrowLeft, ArrowRight } from 'lucide-react'
import { ExternalLink } from '../components/ContactLinks'
import { EvidenceFigure } from '../components/EvidenceFigure'
import { StudyPanel } from '../components/StudyPanel'
import { SystemPath } from '../components/SystemPath'
import { ArchitectureTrace } from '../components/ArchitectureTrace'
import { projects } from '../content/projects'
import { presentation } from '../content/presentation'
import type { Project } from '../content/types'
import { projectPath } from '../routes'
import { Headline, Split } from '../components/Split'

export function CaseStudy({ project }: { project: Project }) {
  const collection = projects.filter(p=>p.placement===project.placement)
  const next = collection[(collection.indexOf(project)+1)%collection.length]
  const info = presentation[project.study.kind]
  const CustomDemo = project.demo
  const back = project.placement==='archive' ? ['/#archive','Back to project archive'] : ['/#projects','Back to selected work']
  return <article className={'shell case-page case-' + project.slug} data-placement={project.placement}>
    <header className="case-heading">
      <a className="back-link" href={back[0]}><ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />{back[1]}</a>
      <div className="case-masthead">
        <div><h1><span className="visually-hidden">{project.title}</span><Split lines={[project.title]} /></h1><p className="case-question accent-line">{project.question}</p>
          <ul className="chapter-stack" aria-label="Technologies"><li className="chapter-field">{project.study.kind==='static' ? project.categories[0] : info.field}</li>{project.technologies.slice(0, 4).map(item => <li key={item}>{item}</li>)}</ul></div>
        <SystemPath kind={project.study.kind} />
      </div>
      <div className="case-credit">
        <div><p><strong>My contribution.</strong> {project.personalContribution}</p><p>{project.teamContext}</p></div>
        <div className="action-list"><a className="solid-link button-primary" href="#study"><span className="button-label">{CustomDemo?'Explore study':project.architecture?'Trace architecture':project.study.kind==='static'?'Project overview':'Explore study'}</span><span className="button-disc"><ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></span></a>{project.sourceUrl&&<ExternalLink href={project.sourceUrl}>Source code</ExternalLink>}{project.liveUrl && <ExternalLink href={project.liveUrl}>Live site</ExternalLink>}{project.status==='Local project'&&<span className="tag quiet">Local project</span>}</div>
      </div>
    </header>
    {CustomDemo ? <section id="study"><Headline lead="interactive study" /><CustomDemo project={project}/></section> : project.architecture ? <section id="study" className="case-network"><Headline lead="system" accent="architecture." /><ArchitectureTrace architecture={project.architecture}/><p>{project.study.kind==='static' && project.study.reading}</p></section> : <StudyPanel study={project.study} />}
    {project.evidence.some(item => item.kind === 'screenshot') && <section id="application" className="application-section">
      <Headline lead="in the" accent="application." />
      {project.evidence.map(item => item.kind === 'screenshot' && <EvidenceFigure image={item} key={item.path} title={info.capture} host={new URL(project.liveUrl ?? item.url).hostname} />)}
    </section>}
    <section className="editorial-row case-engineering" data-rise>
      <Headline lead="how it" accent="works." />
      <div><p>{project.system}</p>
        <ul className="technologies chapter-stack" aria-label="Technologies">{project.technologies.map(item => <li key={item}>{item}</li>)}</ul>
        <h3>Engineering tradeoff</h3><p>{project.tradeoff}</p>
        {project.verification && <><h3>Verification</h3><p>{project.verification}</p></>}
        <ul className="plain-list source-links">{project.evidence.map(item => item.kind !== 'screenshot' && <li key={item.url}><ExternalLink href={item.url}>{item.label}</ExternalLink></li>)}</ul>
      </div>
    </section>
    <nav className="case-footer" aria-label="Case navigation" data-rise><a href={back[0]}><ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />{back[1]}</a>{next !== project && <a className="next-case" href={projectPath(next.slug)}><strong>{next.title}</strong><span className="next-label">next proof</span><ArrowRight size={22} strokeWidth={2} aria-hidden="true" /></a>}</nav>
  </article>
}
