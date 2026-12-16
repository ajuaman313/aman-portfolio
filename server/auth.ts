import { edit } from './editor.ts'
export interface Statement {
  bind(...values: (string | number)[]): Statement
  first<T>(): Promise<T | null>
  all<T>(): Promise<{ results: T[] }>
  run(): Promise<unknown>
}
export interface Environment {
  DB: { prepare(sql: string): Statement, batch(statements: Statement[]): Promise<unknown> }
  ADMIN_USERNAME?: string
  ADMIN_PASSWORD?: string
}

const minute = 60_000
const idle = 30 * minute
const lifetime = 8 * 60 * minute
const cookie = '__Host-portfolio'
const flags = 'Path=/; HttpOnly; Secure; SameSite=Strict'
const encoder = new TextEncoder()

function reply(status: number, until?: number, setCookie?: string) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  if (setCookie) headers.set('Set-Cookie', setCookie)
  return Response.json({ authenticated: Boolean(until), until }, { status, headers })
}

// Reserve an attempt atomically before checking credentials, including concurrent requests.
async function reserve(db: Environment['DB'], bucket: string, limit: number, now: number) {
  return db.prepare(`INSERT INTO login_limits VALUES (?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1
    WHERE attempts < ? RETURNING attempts`).bind(bucket, now + 10 * minute, limit).first()
}

export async function admin(request: Request, env: Environment, now = Date.now()) {
  const url = new URL(request.url)
  const path = url.pathname
  const { DB, ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = env
  if (!username || !password || password.length < 24 || /^\d+$/.test(password)) return reply(503)
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) return reply(403)
  if (request.method !== 'GET' && (request.headers.get('Origin') !== url.origin ||
      request.headers.get('X-Portfolio-Request') !== '1')) return reply(403)

  // A randomly generated, high-entropy Cloudflare secret is required. Never store
  // credentials or raw session identifiers in D1. Rotation invalidates old sessions.
  const key = await crypto.subtle.importKey('raw', encoder.encode(password),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
  const sign = (data: string) => crypto.subtle.sign('HMAC', key, encoder.encode(data))
  const digest = async (token: string) =>
    btoa(String.fromCharCode(...new Uint8Array(await sign(JSON.stringify(['session', username, token])))))

  if (path === '/api/admin/login') {
    if (request.method !== 'POST') return reply(405)
    const length = Number(request.headers.get('Content-Length'))
    if (!length || length > 2048 || request.headers.get('Content-Type') !== 'application/json') return reply(400)
    const ip = request.headers.get('CF-Connecting-IP') ?? 'local'
    const bucket = await digest('ip:' + ip)
    await DB.prepare('DELETE FROM login_limits WHERE until_ms <= ?').bind(now).run()
    if (!await reserve(DB, 'global', 30, now) || !await reserve(DB, bucket, 5, now)) return reply(429)
    const body = await request.json().catch(() => null)
    if (typeof body?.username !== 'string' || typeof body.password !== 'string') return reply(400)
    const expected = await sign(JSON.stringify(['login', username, password]))
    const valid = await crypto.subtle.verify('HMAC', key, expected,
      encoder.encode(JSON.stringify(['login', body.username, body.password])))
    if (!valid) return reply(401)
    const token = crypto.randomUUID() + crypto.randomUUID()
    await DB.prepare('INSERT OR REPLACE INTO admin_session VALUES (1,?,?,?)')
      .bind(await digest(token), now + lifetime, now + idle).run()
    await DB.prepare('DELETE FROM login_limits WHERE bucket=?').bind(bucket).run()
    return reply(200, now + idle, `${cookie}=${token}; ${flags}`)
  }

  const token = request.headers.get('Cookie')?.split(';').map(v => v.trim())
    .find(v => v.startsWith(cookie + '='))?.slice(cookie.length + 1)
  if (!token || !/^[a-f0-9-]{72}$/.test(token)) return reply(401)
  const hash = await digest(token)
  if (path === '/api/admin/logout' && request.method === 'POST') {
    await DB.prepare('DELETE FROM admin_session WHERE digest=?').bind(hash).run()
    return reply(200, undefined, `${cookie}=; Max-Age=0; ${flags}`)
  }

  // Every subsequent admin handler must sit behind this server-side check.
  const session = await DB.prepare(`UPDATE admin_session SET idle_until=min(expires,?)
    WHERE digest=? AND idle_until>? AND expires>? RETURNING idle_until`)
    .bind(now + idle, hash, now, now).first<{ idle_until: number }>()
  if (!session) return reply(401)
  if (path === '/api/admin/session' && request.method === 'GET') return reply(200, session.idle_until)
  return edit(request, DB, session.idle_until)
}
