import { useSyncExternalStore, type CSSProperties } from 'react'

// Experience as a booking sheet, one column a month from January 2025. Each booking
// links to its row. Today's date is read after hydration so the prerendered page and
// the browser agree; until then the sheet runs to the end of 2026 with no "now" line.
const startYear = 2025
const months = 'JFMAMJJASOND'
const loadedOn = typeof window === 'undefined' ? null : new Date()
const noChanges = () => () => {}

export function Timetable() {
  const today = useSyncExternalStore(noChanges, () => loadedOn, () => null)
  const nowIndex = today ? Math.max(18, (today.getFullYear() - startYear) * 12 + today.getMonth()) : null
  const span = Math.max(24, nowIndex === null ? 0 : Math.ceil((nowIndex + 1) / 12) * 12)
  const years = Array.from({ length: span / 12 }, (_, i) => startYear + i)
  const style = { '--months': span, ...(today && nowIndex !== null ? { '--now': nowIndex + (today.getDate() - 1) / 31 } : {}) } as CSSProperties
  return <div className="timetable" style={style} data-lift>
    <div className="timetable-years" aria-hidden="true">{years.map(y => <span key={y}>{y}</span>)}</div>
    <div className="timetable-months" aria-hidden="true">{years.flatMap(y => [...months].map((m, i) => <span key={y + '-' + i}>{m}</span>))}</div>
    <nav className="timetable-bookings" aria-label="Experience timeline"><a href="#brit" data-end style={{ '--from': 17, '--to': 20 } as CSSProperties}>
      <span className="booking-label"><strong>BRIT</strong> May to July 2026</span>
      <span className="booking-bar" aria-hidden="true" />
    </a></nav>
    {today && <span className="timetable-now" aria-hidden="true">now</span>}
  </div>
}
