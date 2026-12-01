import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { getRoute } from './routes'
import './index.css'

const container = document.getElementById('root')
if (!container) throw new Error('Missing application root')
document.documentElement.dataset.interactive = ''
const pathname = window.location.pathname
const route = getRoute(pathname)
document.title = route.title
const app = <React.StrictMode><App pathname={pathname} /></React.StrictMode>
if (container.firstElementChild) hydrateRoot(container, app)
else createRoot(container).render(app)
