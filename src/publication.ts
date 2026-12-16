import { sample, type Portfolio } from './content'
import { validPortfolio } from './model'

// Initialize once before mounting React so navigation and search share one snapshot.
export let publication: Portfolio & { portrait: string, resume: string } = { ...sample, resume: '/sample-resume.pdf', portrait: '' }

export async function loadPublication() {
  const response = await fetch('/api/content')
  if (response.status === 404) return 'unpublished'
  // Static Vite previews serve the SPA document for unmapped URLs.
  if (response.ok && response.headers.get('content-type')?.startsWith('text/html')) {
    if (import.meta.env.DEV || ['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return
    throw new Error('Missing Pages Functions')
  }
  if (!response.ok) throw new Error('Content unavailable')
  const data = await response.json()
  if (!validPortfolio(data.content)) throw new Error('Invalid content')
  if (data.content.fonts) {
    document.documentElement.style.setProperty('--display', data.content.fonts.display)
    document.documentElement.style.setProperty('--body', data.content.fonts.body)
  }
  publication = { ...data.content, resume: data.resume ? '/api/resume' : '',
    portrait: data.portrait ? '/api/portrait' : '' }
}
