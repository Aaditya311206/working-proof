import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { ContactLinks, ExternalLink, ResumeLink } from '../components/ContactLinks'
import { ProjectShowcase } from '../components/ProjectShowcase'
import { archiveProjects, selectedProjects } from '../content/projects'
import { ProofOpening } from '../components/ProofOpening'
import { ProjectArchive } from '../components/ProjectArchive'
import { Headline } from '../components/Split'
import { Odometer } from '../components/Odometer'
import { SkillGraph } from '../components/SkillGraph'
import { Timetable } from '../components/Timetable'
import { Statement } from '../components/Statement'
import { awards, experience, profile } from '../content/profile'

const pad = (n: number) => String(n).padStart(2, '0')

function Tally() {
  const figures = [
    [pad(selectedProjects.length), 'selected proofs, each one you can try'],
    [pad(archiveProjects.length), 'more in the project archive'],
    ['43', 'integration tests passed for ContextOS on Windows'],
    ['2nd', 'place at the Vision2Web hackathon'],
  ]
  return <section className="tally field-accent" aria-label="At a glance">
    <dl className="shell tally-grid" data-rise>{figures.map(([figure, label]) => <div key={label} data-lift><dt>{label}</dt><dd><Odometer value={figure} /></dd></div>)}</dl>
  </section>
}

function Experience() {
  return <section id="experience" className="experience-band">
    <div className="shell">
      <header className="section-heading" data-rise><Headline lead="experience," accent="booked by the month." /><div className="action-list" data-lift><a className="action-link" href="#achievements">Recognition and credentials</a><ResumeLink /></div><Timetable /></header>
      <ol className="experience-list">{experience.map((item) => <li className="experience-row" id={item.id} key={item.organisation} data-rise>
        <div className="experience-title"><h3>{item.role}</h3><p>{item.organisation}</p><p className="experience-date">{item.date}</p></div>
        <div className="experience-detail"><p>{item.description}</p></div>
      </li>)}</ol>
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

  // Reorder on a proof selection only, so anchor navigation and scrolling keep their positions.
  const lead = selectedProjects.find(project => project.slug === leadSlug)
  const showcases = lead ? [lead, ...selectedProjects.filter(project => project !== lead)] : selectedProjects

  return <>
    <ProofOpening selectedSlug={selectedSlug} onSelectProject={selectProof} />
    <Tally />
    <Statement />
    <section id="projects" className="projects-section" aria-labelledby="projects-title">
      <header className="shell work-heading" data-rise><Headline id="projects-title" lead="selected work," accent="shown working." />
        <nav className="project-index" aria-label="Project index" data-lift>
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
      <div className="work-spread">{showcases.map((project, index) => <ProjectShowcase key={project.slug} project={project} number={selectedProjects.indexOf(project) + 1} field={(['ground', 'block', 'paper', 'ground'] as const)[index % 4]} />)}</div>
    </section>
    <ProjectArchive />
    <Experience />
    <div className="profile-band field-block">
      <div className="shell profile-spread">
        <section id="about" className="education" data-rise>
          <h2 className="visually-hidden">Education</h2>
          <p className="grade"><strong>9.23</strong><span>CGPA, out of 10</span></p>
          <div className="grade-ruler" aria-hidden="true" data-lift>{Array.from({ length: 11 }, (_, i) => <span key={i}>{i}</span>)}<i style={{ '--at': .923 } as CSSProperties} /></div>
          <p className="degree">B.Tech in Computer Science Engineering<br />SRM Institute of Science and Technology<br />2024–2028</p>
        </section>
        <section id="skills" className="skills-section" data-rise>
          <Headline lead="technical skills," accent="each with a proof." />
          <SkillGraph />
          <p className="skills-other">Also Java, C, C++, data structures and operating systems.</p>
        </section>
      </div>
    </div>
    <section id="achievements" className="recognition field-paper" data-rise>
      <div className="shell">
        <Headline lead="recognition," accent="pinned up." />
        <p className="pin-hint" data-lift>Psst, they move. Grab one.</p>
        <ul className="credentials" data-lift>{awards.map((item, i) => <li key={item.name} style={{ '--tilt': [-2.2, 1.6, -1, 2.4, -1.8][i % 5] + 'deg' } as CSSProperties}>
          <span className="credential-mark">{item.mark}</span>
          <ExternalLink href={item.url}>{item.name}</ExternalLink>
          <span className="credential-detail">{item.detail}</span>
        </li>)}</ul>
      </div>
    </section>
    <section id="contact" className="contact-section" aria-labelledby="contact-title">
      <div className="arch field-accent" data-rise>
        <div className="shell arch-inner">
          <Headline id="contact-title" lead="seen enough?" accent="let’s talk." />
          <p className="contact-lead" data-lift>I’m looking for a software engineering internship. The quickest way to reach me is email.</p>
          <div className="contact-copy" data-lift>
            <a className="contact-internship button-primary button-inverse" href={'mailto:' + profile.email + '?subject=Software%20engineering%20internship'}><span className="button-label">Discuss an internship</span><span className="button-disc"><ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></span></a>
            <ContactLinks />
          </div>
        </div>
      </div>
    </section>
  </>
}
