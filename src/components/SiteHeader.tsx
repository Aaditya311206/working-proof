import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { profile } from '../content/profile'
import { selectedProjects } from '../content/projects'
import { homeSections } from '../routes'
import { ResumeLink } from './ContactLinks'

// The sections as planets on a star map. x/y place each planet on the desktop map (percent).
const links = [
  { id: 'projects', title: 'Work', note: selectedProjects.length + (selectedProjects.length === 1 ? ' case study' : ' case studies'), tone: 'accent', x: 9, y: 26 },
  { id: 'archive', title: 'Archive', note: 'older builds', tone: 'paper', x: 27, y: 64 },
  { id: 'experience', title: 'Experience', note: 'where I shipped', tone: 'block', x: 45, y: 22 },
  { id: 'skills', title: 'Skills', note: 'the toolkit', tone: 'ring', x: 60, y: 62 },
  { id: 'contact', title: 'Contact', note: 'say hi', tone: 'star', x: 75, y: 28 },
] as const

// A small original rocket for the menu button.
function Rocket() {
  return <svg className="dock-rocket" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.5c3 2.2 4.4 5.6 4.4 9.6v4.4H7.6v-4.4c0-4 1.4-7.4 4.4-9.6Z" fill="currentColor" />
    <circle cx="12" cy="10" r="1.9" fill="var(--accent)" />
    <path d="M7.6 12.6 4.8 15.8v2.4l2.8-1.4ZM16.4 12.6l2.8 3.2v2.4l-2.8-1.4Z" fill="currentColor" />
    <path className="dock-flame" d="M9.7 17.6h4.6c0 2.2-1.1 3.6-2.3 4.4-1.2-.8-2.3-2.2-2.3-4.4Z" fill="currentColor" />
  </svg>
}

export function SiteHeader({ home, caseSection, menuOpen, onMenuToggle }: {
  home: boolean
  caseSection?: 'projects' | 'archive'
  menuOpen: boolean
  onMenuToggle: (open: boolean) => void
}) {
  const [active, setActive] = useState('')
  const menu = useRef<HTMLDetailsElement>(null)
  const summary = useRef<HTMLElement>(null)
  const pendingHash = useRef('')
  const focusFrame = useRef(0)
  const current = caseSection ?? active

  useEffect(() => {
    if (!home) return
    let frame = 0
    const update = () => {
      frame = 0
      let section = ''
      for (const id of homeSections) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 145) section = id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) section = 'contact'
      const anchor = window.location.hash.slice(1)
      const target = anchor ? document.getElementById(anchor) : null
      const anchorTop = target?.getBoundingClientRect().top
      if (anchorTop !== undefined && anchorTop >= 0 && anchorTop <= 180) section = target?.closest('section[id]')?.id ?? section
      setActive(section === 'about' ? 'experience' : section === 'achievements' ? 'skills' : section)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('hashchange', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('hashchange', schedule)
    }
  }, [home])

  useEffect(() => {
    const focusDestination = () => {
      if (pendingHash.current !== location.hash) return
      const destination = document.getElementById(pendingHash.current.slice(1))
      pendingHash.current = ''
      if (!destination) return
      if (!destination.hasAttribute('tabindex')) destination.tabIndex = -1
      destination.focus({ preventScroll: true })
    }
    const scheduleFocus = () => {
      cancelAnimationFrame(focusFrame.current)
      focusFrame.current = requestAnimationFrame(focusDestination)
    }
    const details = menu.current
    window.addEventListener('hashchange', scheduleFocus)
    details?.addEventListener('toggle', scheduleFocus)
    return () => {
      cancelAnimationFrame(focusFrame.current)
      window.removeEventListener('hashchange', scheduleFocus)
      details?.removeEventListener('toggle', scheduleFocus)
    }
  }, [])

  function close() {
    if (menu.current) menu.current.open = false
    onMenuToggle(false)
  }

  function followSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (home) pendingHash.current = event.currentTarget.hash
    close()
  }

  function handleMenuKey(event: KeyboardEvent<HTMLDetailsElement>) {
    const details = event.currentTarget
    if (!details.open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      summary.current?.focus()
    } else if (event.key === 'Tab') {
      const stops = Array.from(details.querySelectorAll<HTMLElement>('summary, .starmap-sheet a[href]'))
      const current = stops.indexOf(document.activeElement as HTMLElement)
      const step = event.shiftKey ? -1 : 1
      const next = current < 0 ? stops[0] : stops.at(current + step) ?? stops[0]
      event.preventDefault()
      next?.focus()
    }
  }
  const base = home ? '' : '/'
  const index = links.findIndex(link => link.id === current)
  const now = index < 0 ? { num: '00', title: home ? 'Launchpad' : 'In orbit' } : { num: String(index + 1).padStart(2, '0'), title: links[index].title }
  const path = links.map(link => link.x + ',' + link.y).join(' ')

  return <>
    <a className="skip-link" inert={menuOpen} href="#main">Skip to content</a>
    <header className="site-header">
      <div className="dock">
        <a className="dock-brand" inert={menuOpen} href={base + '#home'} aria-label="Working Proof home, Aaditya Srivastava">
          <span className="dock-brand-name">aaditya</span><span className="brand-qed" aria-hidden="true">∎</span>
        </a>
        <span className="dock-now" aria-hidden="true" key={now.num}>
          <span className="dock-now-num">{now.num}</span>
          <span className="dock-now-title">{now.title}</span>
        </span>
        <ResumeLink inert={menuOpen} />
        <details className="starmap" ref={menu} onKeyDown={handleMenuKey} onToggle={event => {
          if (event.currentTarget.open) pendingHash.current = ''
          onMenuToggle(event.currentTarget.open)
        }}>
          <summary ref={summary}><Rocket /><span className="dock-menu-word">Menu</span><span className="dock-x" aria-hidden="true"><i /><i /></span></summary>
          <div className="starmap-sheet" data-lenis-prevent>
            <p className="starmap-head" aria-hidden="true">where to? ✶</p>
            <nav aria-label="Primary" className="starmap-nav">
              <svg className="starmap-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polyline points={path} />
              </svg>
              {links.map((link, n) => <a key={link.id} className="planet" data-tone={link.tone} data-id={link.id}
                href={base + '#' + link.id}
                aria-current={current === link.id ? 'location' : undefined}
                style={{ '--n': n, '--x': link.x + '%', '--y': link.y + '%' } as CSSProperties}
                onClick={followSection}>
                <span className="planet-orb" aria-hidden="true" />
                <span className="planet-text">
                  <span className="planet-num" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                  <span className="planet-name">{link.title}</span>
                  <span className="planet-note" aria-hidden="true">{link.note}</span>
                </span>
                {current === link.id && <span className="planet-here" aria-hidden="true">you are here</span>}
              </a>)}
            </nav>
            <div className="starmap-extra">
              <a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a>
              <a href={base + '#contact'} onClick={followSection}>Say hi ∎</a>
              <span className="starmap-esc" aria-hidden="true"><kbd>Esc</kbd> to close</span>
            </div>
          </div>
        </details>
      </div>
    </header>
  </>
}
