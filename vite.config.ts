import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isPreview }) => ({
  // Historical captures and audit builds contain independent HTML entry points.
  // gsap and lenis load through a dynamic import; pre-bundle them so the dev server
  // never re-optimises and reloads the page mid-visit.
  optimizeDeps: { entries: ['index.html'], include: ['gsap', 'gsap/ScrollTrigger', 'gsap/Draggable', 'lenis'] },
  // The CSP allows fonts from 'self' only, so never inline them as data: URIs.
  build: { assetsInlineLimit: (file: string) => file.endsWith('.woff2') ? false : undefined },
  server: { watch: { ignored: ['**/work/**'] } },
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react(), {
    name: 'working-proof-preview-404',
    configurePreviewServer(server) {
      const root = join(server.config.root, server.config.build.outDir)
      server.middlewares.use((request, response, next) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') return next()
        const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
        if (!/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/i.test(pathname)) return next()
        if (existsSync(join(root, pathname, 'index.html'))) {
          if (!pathname.endsWith('/')) {
            const url = new URL(request.url ?? '/', 'http://localhost')
            response.writeHead(308, { Location: pathname + '/' + url.search }).end()
            return
          }
          return next()
        }
        const fallback = join(root, '404.html')
        if (!existsSync(fallback)) return next()
        response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
        response.end(request.method === 'HEAD' ? undefined : readFileSync(fallback))
      })
    },
  }],
}))
