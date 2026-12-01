import { useState } from 'react'
const parts = [
 ['Eligibility','Remove rooms that fail capacity or equipment requirements.'],
 ['Scoring','Weight six factors for each remaining room.'],
 ['Assignment','Choose a feasible combination across the competing bookings.']
] as const
export function AllocatorPlate(){
 const [part,setPart]=useState(0)
 return <figure className="allocator-plate">
   <div className="model-view"><picture><source media="(max-width: 760px)" srcSet="/art/instrument-mobile.webp"/><img src="/art/instrument.webp" width="1536" height="1024" loading="lazy" alt="Exploded concept model with three machined plates representing layers of the allocator"/></picture>
   <span className="object-label mono">Allocation engine / concept model</span>
   <div role="group" aria-label="Inspect allocator layers" data-needs-js>{parts.map(([name],i)=><button key={name} className={'part part-'+i} aria-label={'Inspect '+name.toLowerCase()} aria-pressed={i===part} onClick={()=>setPart(i)}>{String.fromCharCode(65+i)}</button>)}</div>
   </div><figcaption aria-live="polite"><strong>{parts[part][0]}</strong><span>{parts[part][1]}</span></figcaption>
 </figure>
}

