import { useState } from 'react'
import { archiveProjects } from '../content/projects'
import type { Category } from '../content/types'
import { projectPath } from '../routes'
import { Headline } from './Split'

const categories = [...new Set(archiveProjects.flatMap(project=>project.categories))]
export function ProjectArchive() {
  const [filter,setFilter] = useState<Category | 'All'>('All')
  if(!archiveProjects.length)return null
  const rows=archiveProjects.filter(p=>filter==='All'||p.categories.includes(filter))
  return <section id="archive" className="shell archive-section" aria-labelledby="archive-heading" data-rise>
    <header className="archive-head"><Headline id="archive-heading" lead="project archive," accent="smaller proofs." /><span className="archive-count" aria-live="polite" aria-atomic="true"><strong>{String(rows.length).padStart(2, '0')}</strong> / {String(archiveProjects.length).padStart(2, '0')} projects</span></header>
    <div className="archive-filters chips" role="group" aria-label="Filter project archive" data-needs-js>{(['All',...categories] as const).map(c=><button key={c} aria-pressed={c===filter} onClick={()=>setFilter(c)}>{c}</button>)}</div>
    <ul className="archive-list">{rows.map(project=><li key={project.slug} className="field-paper">
      <span className="archive-no" aria-hidden="true">{String(archiveProjects.indexOf(project)+1).padStart(3,'0')}</span><div><h3><a href={projectPath(project.slug)}>{project.title}</a></h3><p>{project.summary}</p></div>
      <div className="archive-meta"><span className="archive-type">{project.categories[0]}</span>{project.pipeline&&<ol className="archive-flow" aria-label="Implementation path">{project.pipeline.map(s=><li key={s}>{s}</li>)}</ol>}{project.sourceUrl&&<a href={project.sourceUrl}>Source code</a>}</div>
    </li>)}</ul>
  </section>
}

