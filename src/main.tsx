import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { SmoothScroll } from '@/components/common'
import { normalizeRoutePath } from '@/seo/routes'
import './index.css'
import App from './App.tsx'

const rootElement = document.getElementById('root')!
const app = (
  <StrictMode>
    <SmoothScroll>
      <App />
    </SmoothScroll>
  </StrictMode>
)

const prerenderedRoute = document
  .querySelector('meta[name="ask-prerender-route"]')
  ?.getAttribute('content')
const currentRoute = normalizeRoutePath(window.location.pathname)
const canHydrate =
  rootElement.hasChildNodes() &&
  Boolean(prerenderedRoute) &&
  prerenderedRoute!.toLowerCase() === currentRoute.toLowerCase()

if (canHydrate) {
  hydrateRoot(rootElement, app)
} else {
  rootElement.replaceChildren()
  createRoot(rootElement).render(app)
}
