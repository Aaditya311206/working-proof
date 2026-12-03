import { useEffect, useState } from 'react'
import { GitFork, BookOpen, CircuitBoard, Layers } from 'lucide-react'
import { ContactLinks, ExternalLink, ResumeLink } from '../components/ContactLinks'
import { Monogram } from '../components/Monogram'
import { ProjectShowcase } from '../components/ProjectShowcase'
import { selectedProjects } from '../content/projects'
import { ProofOpening } from '../components/ProofOpening'
import { ProjectArchive } from '../components/ProjectArchive'
import { awards, experience, profile } from '../content/profile'

function Experience() {
  return <section id="experience" className="experience-band">
    <div className="shell">
      <header className="section-heading"><h2>Experience</h2><div className="action-list"><a className="action-link" href="#achievements">Recognition and credentials</a><ResumeLink /></div></header>
      <div className="experience-list">{experience.map((item, index) => <article className="experience-row" id={index === 0 ? 'brit' : 'ecell'} key={item.organisation}>
        <div className="experience-meta">{item.flow ? <CircuitBoard size={28} strokeWidth={1.2} aria-hidden="true" /> : <GitFork size={28} strokeWidth={1.2} aria-hidden="true" />}<p className="mono">{item.date}</p></div>
        <div className="experience-title"><h3>{item.role}</h3><p>{item.organisation}</p></div>
        <div className="experience-detail"><p>{item.description}</p>
          {item.flow && <ol className="sensor-flow" aria-label="Sensor monitoring data path">{item.flow.map(step => <li key={step}>{step}</li>)}</ol>}
          {item.flow && <details className="work-note"><summary>Trace a sensor reading</summary><p>The Arduino samples temperature and humidity. An SD card keeps the readings until synchronization. The dashboard exposes the history as trends and downloadable reports.</p><a href="/work/environmental-monitor/">Read the monitoring case</a></details>}
          <div className="action-list">{item.links.map(link => <ExternalLink key={link.label} href={link.url}>{link.label}</ExternalLink>)}</div>
        </div>
      </article>)}</div>
    </div>
  </section>
}

export function Home() {
  const [selectedSlug, setSelectedSlug] = useState(selectedProjects[0]?.slug ?? '')
  const [leadSlug, setLeadSlug] = useState(selectedSlug)

  useEffect(() => {
    const syncProjectHash = () => {
      const slug = window.location.hash.slice(1)
      if (selectedProjects.some(project => project.slug === slug)) setSelectedSlug(slug)
    }
    syncProjectHash()
    window.addEventListener('hashchange', syncProjectHash)
    return () => window.removeEventListener('hashchange', syncProjectHash)
  }, [])

  function selectProof(slug: string) {
    setSelectedSlug(slug)
    setLeadSlug(slug)
  }

  // Reorder on dropdown selection only, so anchor navigation and scrolling keep their positions.
  const lead = selectedProjects.find(project => project.slug === leadSlug)
  const showcases = lead ? [lead, ...selectedProjects.filter(project => project !== lead)] : selectedProjects

  return <>
    <ProofOpening selectedSlug={selectedSlug} onSelectProject={selectProof} />
    <section id="projects" className="shell projects-section" aria-labelledby="projects-title">
      <header className="work-heading"><h2 id="projects-title">Selected <em>work</em></h2>
        <nav className="project-index" aria-label="Project index">
          {selectedProjects.map(project => <a
            key={project.slug}
            href={'#' + project.slug}
            aria-current={project.slug === selectedSlug ? 'location' : undefined}
            onClick={event => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setSelectedSlug(project.slug)
            }}
          >{project.title}</a>)}
        </nav>
      </header>
      <div className="work-spread">{showcases.map(project => <ProjectShowcase key={project.slug} project={project} />)}</div>
    </section>
    <ProjectArchive />
    <Experience />
    <div className="shell profile-spread">
      <section id="about" className="education">
        <BookOpen size={25} strokeWidth={1.3} aria-hidden="true" /><h2>Education</h2><p>B.Tech in Computer Science Engineering<br/>SRM Institute of Science and Technology<br/>2024–2028</p><p className="grade"><strong>9.23</strong> CGPA</p>
      </section>
      <section id="skills" className="skills-section">
        <Layers size={25} strokeWidth={1.3} aria-hidden="true" /><h2>Technical skills</h2>
        <ul className="skill-proofs">{[
          ['Systems','C17, TCP, threads, replication','contextos'],
          ['Algorithms and data','TypeScript, SQL, PostgreSQL, constrained optimisation','allotiq'],
          ['Backend and AI','Python, FastAPI, VADER, FastEmbed, semantic search','echo'],
          ['Web applications','JavaScript, React, Node.js, Express, Supabase','legalease']
        ].map(([domain,stack,slug])=><li key={slug}><a href={'/work/'+slug+'/'}><span><strong>{domain}</strong><small>{stack}</small></span><span className="skill-project">{selectedProjects.find(p=>p.slug===slug)?.title}</span></a></li>)}</ul>
        <p className="skills-other">Java · C · C++ · Data structures · Operating systems</p>
      </section>
    </div>
    <section id="achievements" className="shell recognition editorial-row">
      <h2>Recognition</h2>
      <ul className="credentials">{awards.map(item => <li key={item.name}><ExternalLink href={item.url}>{item.name}</ExternalLink><span>{item.detail}</span></li>)}</ul>
    </section>
    <section id="contact" className="contact-section">
      <div className="shell contact-layout"><div className="contact-copy"><p className="eyeline">Contact</p><h2>Get in <em>touch.</em></h2><a className="contact-internship" href={'mailto:'+profile.email+'?subject=Software%20engineering%20internship'}>Discuss an internship</a><ContactLinks /></div><div className="signature"><Monogram /></div></div>
    </section>
  </>
}
