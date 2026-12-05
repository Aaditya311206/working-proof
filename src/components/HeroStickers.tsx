import { useSyncExternalStore } from 'react'

// The space beside the name: a spinning badge that links to contact, Chennai's local
// time on a paper sticker, and a small orange tag. On a mouse they can be pushed around.
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false })
const everySecond = (notify: () => void) => { const id = setInterval(notify, 1000); return () => clearInterval(id) }
const now = () => clock.format(new Date())

export function HeroStickers() {
  // The prerendered page has no clock; the browser fills it in after hydration.
  const time = useSyncExternalStore(everySecond, now, () => null)
  const [hours, minutes] = (time ?? '--:--').split(':')
  return <div className="hero-stickers">
    <a className="spin-badge" href="#contact" aria-label="Open to internships. Get in touch">
      <svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="badge-ring" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0" /></defs><text><textPath href="#badge-ring" textLength="295" lengthAdjust="spacing">open to internships ✶ say hi ✶ </textPath></text></svg>
      <span aria-hidden="true">∎</span>
    </a>
    <p className="clock-sticker">
      <span className="clock-time" aria-hidden="true">{hours}<i>:</i>{minutes}</span>
      <span className="clock-place">{time ? <><span className="visually-hidden">It is {time} </span>in Chennai, IST</> : 'Chennai, IST'}</span>
    </p>
    <p className="tag-sticker">srmist ’28</p>
  </div>
}
