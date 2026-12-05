import { projects } from './content/projects'
import { profile } from './content/profile'

export const homeSections = ['home', 'projects', 'archive', 'experience', 'about', 'skills', 'achievements', 'contact'] as const
export const projectPath = (slug: string) => '/work/' + slug + '/'
export const staticPaths = ['/', ...projects.map(project => projectPath(project.slug))]
export const siteName = profile.name
export const siteDescription = 'Explore Aaditya Srivastava’s software engineering portfolio through working studies in distributed systems, allocation algorithms and AI.'

export function getRoute(pathname: string) {
  const path = pathname.replace(/\/+$/, '') + '/'
  if (path === '/') return { kind: 'home', title: siteName, description: siteDescription } as const
  const project = projects.find(record => projectPath(record.slug) === path)
  if (project) return { kind: 'project', project, title: project.title + ' | ' + siteName, description: project.summary } as const
  return { kind: 'missing', title: 'Page not found | ' + siteName, description: 'Return to Aaditya Srivastava’s portfolio.' } as const
}
