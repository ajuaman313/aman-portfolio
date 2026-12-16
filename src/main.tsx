import { Admin } from './Admin'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import './index.css'
import './pages.css'
import { loadPublication } from './publication'

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')

async function start(element: HTMLElement) {
  const admin = /^\/admin\/?$/.test(location.pathname)
  try {
    if (!admin && location.protocol !== 'file:' && await loadPublication() === 'unpublished') {
      element.textContent = 'Portfolio coming soon.'
      return
    }
  } catch {
    element.textContent = 'Portfolio unavailable. Please reload to try again.'
    return
  }
  createRoot(element).render(
    <StrictMode>
      <BrowserRouter>
        {admin ? <Admin /> : <App />}
      </BrowserRouter>
    </StrictMode>,
  )
}
void start(root)
