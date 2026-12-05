import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUp } from 'lucide-react'
import { Split } from './components/Split'
import { profile } from './content/profile'
import { SiteHeader } from './components/SiteHeader'
import { Home } from './pages/Home'
import { CaseStudy } from './pages/CaseStudy'
import { getRoute } from './routes'
import { useMotion } from './motion/useMotion'

// Sections fade and lift in once as they reach the viewport. Without JavaScript,
// or with reduced motion, everything is simply there.
function useRise(key: string) {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-rise]:not([data-risen])'))
    if (!motion.matches || !('IntersectionObserver' in window)) {
      items.forEach(item => { item.dataset.risen = '' })
      return
    }
    const observer = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
        const item = entry.target as HTMLElement
        item.style.transitionDelay = index * 90 + 'ms'
        item.dataset.risen = ''
        observer.unobserve(item)
      })
    }, { rootMargin: '0px 0px -8% 0px' })
    items.forEach(item => {
      const top = item.getBoundingClientRect().top
      if (top < window.innerHeight * .92) item.dataset.risen = ''
      else { item.dataset.waiting = ''; observer.observe(item) }
    })
    const revealWithoutMotion = () => {
      if (motion.matches) return
      observer.disconnect()
      items.forEach(item => { item.dataset.risen = '' })
    }
    motion.addEventListener('change', revealWithoutMotion)
    return () => {
      motion.removeEventListener('change', revealWithoutMotion)
      observer.disconnect()
    }
  }, [key])
}

export default function App({ pathname }: { pathname: string }) {
  const route = getRoute(pathname)
  const [menuOpen, setMenuOpen] = useState(false)
  useRise(pathname)
  useMotion()
  return <>
    <SiteHeader menuOpen={menuOpen} onMenuToggle={setMenuOpen} home={route.kind === 'home'} caseSection={route.kind==='project' ? (route.project.placement==='archive'?'archive':'projects') : undefined} />
    <main id="main" tabIndex={-1} inert={menuOpen}>
      {route.kind === 'home' && <Home />}
      {route.kind === 'project' && <CaseStudy project={route.project} />}
      {route.kind === 'missing' && <section className="shell missing-page">
        <p className="missing-code" aria-hidden="true">404</p>
        <h1><span className="visually-hidden">Page not found</span><Split lines={['page not found']} /></h1>
        <p className="accent-line missing-accent">nothing to prove here.</p>
        <p>This page moved or never existed.</p>
        <p><a className="button-primary" href="/#home"><span className="button-label">Return to the portfolio</span><span className="button-disc"><ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></span></a></p>
      </section>}
    </main>
    <footer inert={menuOpen} className={'site-footer field-accent' + (route.kind === 'home' ? ' after-arch' : '')}>
      <div className="shell footer-links">
        <span>Working Proof by {profile.name}</span>
        <nav aria-label="Elsewhere"><a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><a href={route.kind === 'home' ? '#home' : '/#home'}>Back to top <ArrowUp size={15} strokeWidth={2} aria-hidden="true" /></a></nav>
      </div>
      <p className="footer-wordmark" aria-hidden="true">aaditya<span>∎</span></p>
    </footer>
  </>
}
