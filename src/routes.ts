import { projects } from './content/projects'

export const homeSections = ['home', 'projects', 'archive', 'experience', 'about', 'skills', 'achievements', 'contact'] as const
export const projectPath = (slug: string) => '/work/' + slug + '/'
export const staticPaths = ['/', ...projects.map(project => projectPath(project.slug))]
export const siteTitle = 'Aaditya Srivastava | Software developer'
export const siteDescription = 'Explore Aaditya Srivastava’s software engineering portfolio through working studies in distributed systems, allocation algorithms and AI.'

export function getRoute(pathname: string) {
  const path = pathname.replace(/\/+$/, '') + '/'
  if (path === '/') return { kind: 'home', title: siteTitle, description: siteDescription } as const
  const project = projects.find(record => projectPath(record.slug) === path)
  if (project) return { kind: 'project', project, title: project.title + ' | Aaditya Srivastava', description: project.summary } as const
  return { kind: 'missing', title: 'Page not found | Aaditya Srivastava', description: 'Return to Aaditya Srivastava’s portfolio.' } as const
}
