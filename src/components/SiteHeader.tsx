import { useEffect, useRef, useState } from 'react'
import { Contrast, Menu } from 'lucide-react'
import { profile } from '../content/profile'
import { homeSections } from '../routes'
import { ResumeLink } from './ContactLinks'
import { Monogram } from './Monogram'

const links = [['projects', 'Work'], ['archive', 'Archive'], ['experience', 'Experience'], ['skills', 'Skills'], ['contact', 'Contact']] as const

export function SiteHeader({ home, caseSection }: { home: boolean; caseSection?: 'projects'|'archive' }) {
  const [active, setActive] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null)
  const menu = useRef<HTMLDetailsElement>(null)
  const summary = useRef<HTMLElement>(null)
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const syncTheme = () => setTheme(document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && media.matches) ? 'dark' : 'light')
    syncTheme()
    media.addEventListener('change', syncTheme)
    if (!home) return () => media.removeEventListener('change', syncTheme)
    let frame = 0
    const update = () => {
      frame = 0
      let current = ''
      for (const section of homeSections) {
        if ((document.getElementById(section)?.getBoundingClientRect().top ?? Infinity) <= 145) current = section
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact'
      const anchor = window.location.hash.slice(1)
      const target = document.getElementById(anchor)
      const anchorTop = target?.getBoundingClientRect().top
      const section = anchorTop !== undefined && anchorTop >= 0 && anchorTop <= 180 ? target?.closest('section[id]')?.id ?? current : current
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
      media.removeEventListener('change', syncTheme)
    }
  }, [home])
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    setTheme(next)
    try { localStorage.setItem('portfolio-theme', next) } catch { /* Theme works for this visit. */ }
  }
  const close = () => { if (menu.current) menu.current.open = false }
  const nav = (mobile = false) => links.map(([id, title]) => <a key={id} href={(home ? '' : '/') + '#' + id} aria-current={active === id || caseSection===id ? 'location' : undefined} onClick={mobile ? close : undefined}>{title}</a>)
  const control = theme && <button type="button" className="theme-button" onClick={toggle} title={theme === 'dark' ? 'Switch to paper theme' : 'Switch to dark theme'} aria-label={theme === 'dark' ? 'Switch to paper theme' : 'Switch to dark theme'}><Contrast size={18} strokeWidth={1.5} aria-hidden="true" /><span>{theme === 'dark' ? 'Paper theme' : 'Dark theme'}</span></button>
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><div className="shell header-inner">
      <a className="brand" href={home ? '#home' : '/#home'} aria-label="Working Proof home, Aaditya Srivastava"><Monogram small /><span>Working Proof</span></a>
      <nav aria-label="Primary" className="desktop-nav">{nav()}<a href={profile.github}>GitHub</a></nav>
      <div className="header-tools"><span className="desktop-theme">{control}</span><ResumeLink />
        <details className="mobile-nav" ref={menu} onKeyDown={event => {
          if (event.key === 'Escape' && menu.current?.open) { event.preventDefault(); close(); summary.current?.focus() }
        }}>
          <summary ref={summary}><Menu size={17} aria-hidden="true" />Menu</summary><nav aria-label="Mobile navigation">{nav(true)}<a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a>{control}</nav>
        </details>
      </div>
    </div></header>
  </>
}
