import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Buffer } from 'node:buffer'
/* global fetch */
import { sample } from '../src/content.ts'

const request = (path, method = 'GET') => fetch('http://127.0.0.1:8788/api/' + path, { method })
const snapshot = await (await request('content?stage=draft')).json()
assert.deepEqual(snapshot.content, sample)
assert.equal(snapshot.resume, true)
const resume = await request('resume')
assert.equal(resume.headers.get('Content-Type'), 'application/pdf')
assert.deepEqual(Buffer.from(await resume.arrayBuffer()), readFileSync('public/sample-resume.pdf'))
assert.equal((await request('draft')).status, 404)
assert.equal((await request('portrait')).status, 404)
assert.equal((await request('content', 'POST')).status, 405)
