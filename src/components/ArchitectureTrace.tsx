import { useState } from 'react'
import type { Architecture } from '../content/types'

export function ArchitectureTrace({ architecture }: { architecture: Architecture }) {
  const [index,setIndex] = useState(0)
  const step = architecture.steps[index]
  if (!step) return null
  const cols = Math.ceil(Math.sqrt(architecture.nodes.length))
  const rows = Math.ceil(architecture.nodes.length / cols)
  const width = cols * 196, height = rows * 94
  const point = (i:number) => ({x:(i%cols)*196+98,y:Math.floor(i/cols)*94+47})
  const edges = new Set(architecture.steps.flatMap(s=>s.route.slice(1).map((b,i)=>[s.route[i],b].sort((a,b)=>a-b).join(':'))))
  const active = new Set(step.route.slice(1).map((b,i)=>[step.route[i],b].sort((a,b)=>a-b).join(':')))
  return <div className="network-trace receipt">
    <div className="network-map">
      <p className="trace-title eyebrow">{architecture.title}</p>
      <svg viewBox={'0 0 '+width+' '+height} role="img" aria-label={'Active path: '+step.route.map(i=>architecture.nodes[i]).join(' to ')}>
        {Array.from(edges,key=>{const [a,b]=key.split(':').map(Number).map(point);return <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={active.has(key)?'edge active':'edge'}/>})}
        {architecture.nodes.map((node,i)=>{const {x,y}=point(i);return <g key={node} className={step.route.includes(i)?'peer active':'peer'}><rect x={x-72} y={y-23} width="144" height="46" rx="5"/><circle cx={x-57} cy={y} r="3"/><text x={x+4} y={y+4} textAnchor="middle">{node}</text></g>})}
      </svg>
    </div>
    <div className="network-console">
      <div role="group" aria-label="Architecture scenario" className="stage-switch chips" data-needs-js>{architecture.steps.map((s,i)=><button key={s.label} aria-pressed={index===i} onClick={()=>setIndex(i)}>{s.label}</button>)}</div>
      <div aria-live="polite"><h4>{step.label}</h4><p>{step.detail}</p><samp>{step.trace}</samp></div>
    </div>
  </div>
}

