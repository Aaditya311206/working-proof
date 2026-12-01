import { useState } from 'react'
import { archiveProjects } from '../content/projects'
import type { Category } from '../content/types'
import { projectPath } from '../routes'

const categories = [...new Set(archiveProjects.flatMap(project=>project.categories))]
export function ProjectArchive() {
  const [filter,setFilter] = useState<Category | 'All'>('All')
  if(!archiveProjects.length)return null
  const rows=archiveProjects.filter(p=>filter==='All'||p.categories.includes(filter))
  return <section id="archive" className="shell archive-section" aria-labelledby="archive-heading">
    <header className="archive-head"><h2 id="archive-heading">Project <em>archive</em></h2><span className="mono" aria-live="polite" aria-atomic="true">{rows.length} / {archiveProjects.length} projects</span></header>
    <div className="archive-filters" role="group" aria-label="Filter project archive" data-needs-js>{(['All',...categories] as const).map(c=><button key={c} aria-pressed={c===filter} onClick={()=>setFilter(c)}>{c}</button>)}</div>
    <ul className="archive-list">{rows.map(project=><li key={project.slug}>
      <div className="archive-type mono">{project.categories[0]}</div><div><h3><a href={projectPath(project.slug)}>{project.title}</a></h3><p>{project.summary}</p></div>
      <div className="archive-meta">{project.pipeline&&<ol className="archive-flow" aria-label="Implementation path">{project.pipeline.map(s=><li key={s}>{s}</li>)}</ol>}{project.sourceUrl&&<a href={project.sourceUrl}>Source code</a>}</div>
    </li>)}</ul>
  </section>
}

