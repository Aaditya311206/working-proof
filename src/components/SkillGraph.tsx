import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { selectedProjects } from '../content/projects'

// Technical skills as a dependency graph: every tool wired to the projects that use it.
// Point at a project to light its tools, or at a tool to light its projects.
const domains: Record<string, string> = { contextos: 'Systems', allotiq: 'Algorithms', echo: 'Backend and AI', legalease: 'Web apps' }
const order = ['contextos', 'allotiq', 'echo', 'legalease']
const projects = order.map(slug => selectedProjects.find(p => p.slug === slug)).filter(p => p !== undefined)
  .map(p => ({ slug: p.slug, title: p.title, tools: p.technologies.flatMap(t => t.split(' / ')) }))
const tools = [...new Set(projects.flatMap(p => p.tools))]
  .map(name => { const at = projects.flatMap((p, i) => p.tools.includes(name) ? [i] : []); return { name, at, mean: at.reduce((a, b) => a + b, 0) / at.length } })
  .sort((a, b) => a.mean - b.mean || a.at.length - b.at.length)

type Edge = { d: string; slug: string; tool: string }

export function SkillGraph() {
  const box = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState<Edge[]>([])
  const [project, setProject] = useState(order[0])
  const [tool, setTool] = useState<string | null>(null)

  useEffect(() => {
    const root = box.current
    if (!root) return
    const measure = () => {
      const origin = root.getBoundingClientRect()
      const next: Edge[] = []
      for (const p of projects) {
        const node = root.querySelector<HTMLElement>('[data-project="' + p.slug + '"]')?.getBoundingClientRect()
        if (!node) continue
        for (const name of p.tools) {
          const chip = root.querySelector<HTMLElement>('[data-tool="' + CSS.escape(name) + '"]')?.getBoundingClientRect()
          if (!chip) continue
          const x1 = node.left + node.width / 2 - origin.left, y1 = node.bottom - origin.top
          const x2 = chip.left + chip.width / 2 - origin.left, y2 = chip.top - origin.top
          const bend = (y2 - y1) * .55
          next.push({ slug: p.slug, tool: name, d: `M${x1.toFixed(1)} ${y1.toFixed(1)} C${x1.toFixed(1)} ${(y1 + bend).toFixed(1)} ${x2.toFixed(1)} ${(y2 - bend).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}` })
        }
      }
      setEdges(next)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [])

  const lit = (slug: string, name: string) => tool ? name === tool : slug === project
  const activeTools = new Set(tool ? [tool] : projects.find(p => p.slug === project)?.tools)
  const activeProjects = new Set(tool ? projects.filter(p => p.tools.includes(tool)).map(p => p.slug) : [project])

  return <div className="skill-graph" ref={box} onMouseLeave={() => setTool(null)} data-lift>
    <ul className="graph-projects">{projects.map(p => <li key={p.slug}>
      <a href={'/work/' + p.slug + '/'} data-project={p.slug} data-on={activeProjects.has(p.slug) || undefined}
        onMouseEnter={() => { setTool(null); setProject(p.slug) }} onFocus={() => { setTool(null); setProject(p.slug) }}>
<strong>{p.title}<ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" /></strong>
        <span className="graph-stack">{domains[p.slug]}: {p.tools.join(', ')}</span>
      </a>
    </li>)}</ul>
    <svg className="graph-wires" aria-hidden="true">{edges.filter(e => lit(e.slug, e.tool)).map(e => <path key={e.slug + e.tool} d={e.d} pathLength={1} />)}</svg>
    <ul className="graph-tools" aria-label="Tools across the selected projects">{tools.map(t => <li key={t.name} data-tool={t.name} data-on={activeTools.has(t.name) || undefined} onMouseEnter={() => setTool(t.name)}>{t.name}{t.at.length > 1 && <sup aria-label={'used in ' + t.at.length + ' projects'}>×{t.at.length}</sup>}</li>)}</ul>
  </div>
}
