import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import test from 'node:test'
/* global Request */
import { admin } from '../server/auth.ts'

function fixture() {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync('migrations/0003_admin.sql', 'utf8'))
  const env = {
    ADMIN_USERNAME: 'test-owner', ADMIN_PASSWORD: randomUUID(),
    DB: { prepare(sql) {
      const stmt = db.prepare(sql)
      let args = []
      return {
        bind(...values) { args = values; return this },
        run: () => stmt.run(...args),
        first: () => stmt.get(...args),
      }
    } },
  }
  const origin = 'https://portfolio.example'
  function call(path, { cookie = '', minute = 0, password = env.ADMIN_PASSWORD, headers = {} } = {}) {
    const body = path === 'login' ? JSON.stringify({ username: env.ADMIN_USERNAME, password }) : ''
    return admin(new Request(origin + '/api/admin/' + path, {
      method: path === 'session' || path.startsWith('backup') ? 'GET' : 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Length': String(body.length),
        'Content-Type': 'application/json', 'X-Portfolio-Request': '1', ...headers },
      body: body || undefined,
    }), env, minute * 60000)
  }
  return { call, env }
}

test('one session, secure cookie, rotation and logout', async () => {
  const { call, env } = fixture()
  assert.equal((await call('session')).status, 401)
  const previous = (await call('login')).headers.get('set-cookie')
  const cookie = (await call('login')).headers.get('set-cookie')
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/)
  assert.equal((await call('session', { cookie: previous })).status, 401)
  assert.equal((await call('session', { cookie })).status, 200)
  assert.equal((await call('logout', { cookie })).status, 200)
  assert.equal((await call('session', { cookie })).status, 401)
  const another = (await call('login')).headers.get('set-cookie')
  env.ADMIN_PASSWORD = randomUUID()
  assert.equal((await call('session', { cookie: another })).status, 401)
  delete env.ADMIN_PASSWORD
  assert.equal((await call('login')).status, 503)
})

test('idle timeout and absolute expiry', async () => {
  const { call } = fixture()
  const cookie = (await call('login')).headers.get('set-cookie')
  assert.equal((await call('session', { cookie, minute: 30 })).status, 401)
  const active = (await call('login')).headers.get('set-cookie')
  for (let minute = 20; minute < 480; minute += 20)
    assert.equal((await call('session', { cookie: active, minute })).status, 200)
  assert.equal((await call('session', { cookie: active, minute: 480 })).status, 401)
})

test('origin and header checks, failed login throttling and recovery', async () => {
  const { call } = fixture()
  assert.equal((await call('login', { headers: { Origin: 'https://other.example' } })).status, 403)
  assert.equal((await call('login', { headers: { 'X-Portfolio-Request': '' } })).status, 403)
  for (let i = 0; i < 5; i++)
    assert.equal((await call('login', { password: randomUUID() })).status, 401)
  assert.equal((await call('login')).status, 429)
  assert.equal((await call('login', { minute: 10 })).status, 200)
})

test('backup content and files require an active session', async () => {
  const {call}=fixture()
  const cookie=(await call('login')).headers.get('set-cookie')
  for (const path of ['backup?stage=draft','backup?stage=published&slot=resume&revision=0']) {
    assert.equal((await call(path)).status,401)
    assert.equal((await call(path,{cookie,minute:31})).status,401)
  }
})
