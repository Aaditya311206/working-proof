import { presentation } from '../content/presentation'
import type { Study } from '../content/types'

// Each row depicts the same data transition as its three stage labels.
const diagrams = {
  allocation: [
    'M2 5h13l9 9h20 M2 14h12m6 0h6 M2 23h13l9-9 M31 5l6 6m0-6-6 6',
    'M3 4v21h40 M8 19h28 M8 13h18 M8 7h8',
    'M3 5C20 5 24 23 43 23 M3 14C20 14 24 5 43 5 M3 23C20 23 24 14 43 14',
  ],
  feedback: [
    'M2 6h17m5 0h18 M2 14h8m5 0h16m5 0h6 M2 22h19 M16 11h14v6H16z',
    'M2 16h7l4-10 6 18 7-20 5 12h12 M2 26h41',
    'M6 8l11 5-8 10m8-10 16-8m-16 8 17 9 M3 5h5v5H3z M14 10h6v6h-6z M30 2h5v5h-5z M32 20h5v5h-5z M6 21h4v4H6z',
  ],
  document: [
    'M7 3h22l7 6v18H7z M29 3v7h7 M12 14h18m-18 5h13',
    'M3 6h37 M3 14h23m5 0h8 M3 22h34 M1 11h27v6H1z',
    'M3 4h18v16H9l-6 5z M8 9h9m-9 5h6 M26 10h14v13h-5l-5 4v-4h-4z',
  ],
  static: [],
}

export function SystemPath({ kind, compact = false }: { kind: Study['kind']; compact?: boolean }) {
  const steps = presentation[kind].path
  if (!steps.length) return null
  return <div className={compact ? 'system-path path-compact' : 'system-path path-plate'}>
    {!compact && <p className="mono">System path</p>}
    <ol aria-label="System path">{steps.map((step, i) => <li key={step}>
      <span className="path-port" aria-hidden="true"><i /></span>
      {!compact && <svg aria-hidden="true" viewBox="0 0 46 30" width="52" height="34"><path d={diagrams[kind][i]} /></svg>}
      <span>{step}</span>
    </li>)}</ol>
  </div>
}
