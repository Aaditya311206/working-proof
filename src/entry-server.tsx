import { renderToString } from 'react-dom/server'
import App from './App'
import { getRoute, staticPaths } from './routes'

export { siteName } from './routes'
export const paths = staticPaths
export function renderPage(pathname: string) {
  const route = getRoute(pathname)
  return { title: route.title, description: route.description, html: renderToString(<App pathname={pathname} />) }
}
