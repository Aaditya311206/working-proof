import { profile } from './content/profile'
import { SiteHeader } from './components/SiteHeader'
import { Home } from './pages/Home'
import { CaseStudy } from './pages/CaseStudy'
import { getRoute } from './routes'

export default function App({ pathname }: { pathname: string }) {
  const route = getRoute(pathname)
  return <>
    <SiteHeader home={route.kind === 'home'} caseSection={route.kind==='project' ? (route.project.placement==='archive'?'archive':'projects') : undefined} />
    <main id="main" tabIndex={-1}>
      {route.kind === 'home' && <Home />}
      {route.kind === 'project' && <CaseStudy project={route.project} />}
      {route.kind === 'missing' && <section className="shell missing-page">
        <p className="mono">404</p><h1>Page not found</h1><p><a href="/">Return to the portfolio</a></p>
      </section>}
    </main>
    <footer className="site-footer"><div className="shell"><span>Working Proof <i aria-hidden="true">/</i> {profile.name}</span><a href={route.kind === 'home' ? '#home' : '/#home'}>Back to top</a></div></footer>
  </>
}
