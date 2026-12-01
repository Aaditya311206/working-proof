import { ExternalLink } from '../components/ContactLinks'
import { EvidenceFigure } from '../components/EvidenceFigure'
import { StudyPanel } from '../components/StudyPanel'
import { SystemPath } from '../components/SystemPath'
import { ArchitectureTrace } from '../components/ArchitectureTrace'
import { projects } from '../content/projects'
import { presentation } from '../content/presentation'
import type { Project } from '../content/types'
import { projectPath } from '../routes'

export function CaseStudy({ project }: { project: Project }) {
  const collection = projects.filter(p=>p.placement===project.placement)
  const next = collection[(collection.indexOf(project)+1)%collection.length]
  const info = presentation[project.study.kind]
  const CustomDemo = project.demo
  const back = project.placement==='archive' ? ['/#archive','Back to project archive'] : ['/#projects','Back to selected work']
  return <article className={'shell case-page case-' + project.slug} data-placement={project.placement}>
    <header className="case-heading">
      <a className="back-link" href={back[0]}>{back[1]}</a>
      <div className="case-masthead">
        <div><p className="eyeline">{project.study.kind==='static' ? project.categories[0] : info.field}</p><h1>{project.title}</h1><p className="case-question">{project.question}</p></div>
        <SystemPath kind={project.study.kind} />
      </div>
      <div className="case-credit">
        <div><p><strong>My contribution.</strong> {project.personalContribution}</p><p>{project.teamContext}</p></div>
        <div className="action-list"><a className="solid-link" href="#study">{CustomDemo?'Explore study':project.architecture?'Trace architecture':project.study.kind==='static'?'Project overview':'Explore study'}</a>{project.sourceUrl&&<ExternalLink href={project.sourceUrl}>Source code</ExternalLink>}{project.liveUrl && <ExternalLink href={project.liveUrl}>Live site</ExternalLink>}{project.status==='Local project'&&<span className="mono">Local project</span>}</div>
      </div>
    </header>
    {CustomDemo ? <section id="study"><h2>Interactive study</h2><CustomDemo project={project}/></section> : project.architecture ? <section id="study" className="case-network"><h2>System architecture</h2><ArchitectureTrace architecture={project.architecture}/><p>{project.study.kind==='static' && project.study.reading}</p></section> : <StudyPanel study={project.study} />}
    {project.evidence.some(item => item.kind === 'screenshot') && <section id="application" className="application-section">
      <h2>In the application</h2>
      {project.evidence.map(item => item.kind === 'screenshot' && <EvidenceFigure image={item} key={item.path} title={info.capture} host={new URL(project.liveUrl ?? item.url).hostname} />)}
    </section>}
    <section className="editorial-row case-engineering">
      <h2>How it works</h2>
      <div><p>{project.system}</p>
        <p className="technologies mono">{project.technologies.join(' / ')}</p>
        <h3>Engineering tradeoff</h3><p>{project.tradeoff}</p>
        {project.verification && <><h3>Verification</h3><p>{project.verification}</p></>}
        <ul className="plain-list source-links">{project.evidence.map(item => item.kind !== 'screenshot' && <li key={item.url}><ExternalLink href={item.url}>{item.label}</ExternalLink></li>)}</ul>
      </div>
    </section>
    <nav className="case-footer action-list" aria-label="Case navigation"><a href={back[0]}>{back[1]}</a>{next !== project && <a href={projectPath(next.slug)}>Next case · {next.title}</a>}</nav>
  </article>
}
