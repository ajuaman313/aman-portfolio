import { assembleAsset, type Part } from '../../src/assets'
import { validPortfolio } from '../../src/model'

import { admin, type Environment } from '../../server/auth'
const headers = { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' }

export async function onRequest({ request, env }: { request: Request, env: Environment }) {
  const path = new URL(request.url).pathname
  if (path.startsWith('/api/admin/')) {
    return admin(request, env).catch(() => Response.json({ authenticated: false }, { status: 503, headers }))
  }
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET' } })
  }
  const missing = () => new Response(null, { status: 404, headers })
  try {
    if (path === '/api/content') {
      const row = await env.DB.prepare(`SELECT document,
        EXISTS(SELECT 1 FROM assets WHERE stage='published' AND slot='portrait') AS portrait,
        EXISTS(SELECT 1 FROM assets WHERE stage='published' AND slot='resume') AS resume
        FROM portfolio WHERE stage='published'`).first<{document: string, portrait: number, resume: number}>()
      if (!row) return missing()
      const content: unknown = JSON.parse(row.document)
      if (!validPortfolio(content)) throw new Error('Invalid publication')
      return Response.json({ content, portrait: !!row.portrait, resume: !!row.resume }, { headers })
    }
    if (path !== '/api/portrait' && path !== '/api/resume') return missing()
    const slot = path === '/api/resume' ? 'resume' : 'portrait'
    // One ordered snapshot. Hex avoids D1 expanding every byte into a JS number.
    const { results } = await env.DB.prepare(
      "SELECT part,size,mime,hex(data) AS encoded FROM assets WHERE stage='published' AND slot=? ORDER BY part"
    ).bind(slot).all<Part>()
    if (!results.length) return missing()
    const asset = assembleAsset(slot, results)
    return new Response(asset, { headers: {
      ...headers, 'Content-Type': asset.type,
      'Content-Disposition': slot === 'resume' ? 'attachment; filename="resume.pdf"' : 'inline',
    } })
  } catch {
    return Response.json({ error: 'Publication unavailable' }, { status: 503, headers })
  }
}
