import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { URL } from 'node:url'
import { paths, renderPage, siteName } from '../work/prerender/entry-server.js'

const template = await readFile('dist/index.html', 'utf8')
// The opening can paint from the prerendered response while the interactive module downloads.
let homeTemplate = template.replace('<script type="module"', '<script type="module" fetchpriority="low"')
for (const [tag, href] of template.matchAll(/<link rel="stylesheet"[^>]*href="(\/assets\/[\w.-]+\.css)"[^>]*>/g)) {
  const css = await readFile(join('dist', href.slice(1)), 'utf8')
  homeTemplate = homeTemplate.replace(tag, () => '<style>' + css + '</style>')
}
const isVercelBuild = ['production', 'preview'].includes(process.env.VERCEL_ENV)
const productionHost = isVercelBuild ? 'aadityas.is-a.dev' : process.env.VERCEL_PROJECT_PRODUCTION_URL
const originInput = process.env.SITE_ORIGIN || (productionHost && 'https://' + productionHost)
const site = originInput ? new URL(originInput) : null
if (site && (!['http:', 'https:'].includes(site.protocol) || site.username || site.password || site.pathname !== '/' || site.search || site.hash)) {
  throw new Error('Provide a public HTTP(S) origin without credentials, a path, a query or a fragment.')
}
if (process.env.VERCEL_ENV === 'production' && site?.protocol !== 'https:') {
  throw new Error('Production requires an HTTPS SITE_ORIGIN or VERCEL_PROJECT_PRODUCTION_URL.')
}
const origin = site?.origin ?? ''
const preview = process.env.VERCEL_ENV === 'preview'
// Authorize the two pre-hydration scripts using their exact built text.
const hashes = Array.from(template.matchAll(/<script>([\s\S]*?)<\/script>/g), ([, script]) => {
  const hash = createHash('sha256').update(script.replaceAll('\r\n', '\n')).digest('base64')
  return "'sha256-" + hash + "'"
})
const policy = "default-src 'self'; script-src 'self' " + hashes.join(' ') +
  "; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'"

const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

async function emit(pathname, file) {
  const page = renderPage(pathname)
  const canonical = origin && file !== '404.html' ? origin + pathname : ''
  const metadata = [
    '<meta http-equiv="Content-Security-Policy" content="' + escape(policy) + '">',
    '<title>' + escape(page.title) + '</title>',
    '<meta name="description" content="' + escape(page.description) + '">',
    '<meta property="og:title" content="' + escape(page.title) + '">',
    '<meta property="og:description" content="' + escape(page.description) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="' + escape(siteName) + '">',
    '<meta property="og:image" content="' + escape(origin + '/social-card.png') + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="' + escape(siteName + '’s software engineering portfolio') + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    canonical && '<meta property="og:url" content="' + escape(canonical) + '">',
    canonical && '<link rel="canonical" href="' + escape(canonical) + '">',
    (preview || file === '404.html') && '<meta name="robots" content="noindex">',
  ].filter(Boolean).join('\n    ')
  const target = join('dist', file)
  await mkdir(dirname(target), { recursive: true })
  const document = pathname === '/' ? homeTemplate : template
  await writeFile(target, document.replace('<!--page-metadata-->', () => metadata).replace('<!--page-content-->', () => page.html))
}
await Promise.all([...paths.map(path => emit(path, path.slice(1) + 'index.html')), emit('/404.html', '404.html')])
await writeFile('dist/robots.txt', (preview ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n') +
  (origin && !preview ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''))
const packages = ['@fontsource/bricolage-grotesque', '@fontsource/syne', '@fontsource/geist-mono', '@fontsource/host-grotesk', '@fontsource/doto', 'react', 'react-dom', 'scheduler', 'lucide-react']
const notices = await Promise.all([...packages, 'lenis'].map(async name => name + '\n\n' + await readFile(join('node_modules', name, 'LICENSE'), 'utf8')))
const gsap = JSON.parse(await readFile('node_modules/gsap/package.json', 'utf8'))
notices.push('gsap\n\n' + gsap.license)
await writeFile('dist/third-party-notices.txt', notices.join('\n\n'))
if (origin && !preview) {
  const urls = paths.map(path => '<url><loc>' + escape(origin + path) + '</loc></url>').join('\n')
  await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n')
}
