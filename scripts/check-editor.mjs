/* global Request, FormData, Blob */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { localDatabase } from './local-db.mjs'
import { edit } from '../server/editor.ts'
import { sample } from '../src/content.ts'

function submit(db, document, revision, path = 'draft', file) {
  const body = new FormData()
  body.set('document', JSON.stringify(document))
  body.set('revision', String(revision))
  if (file) body.set('resume',file)
  const request = new Request('https://example.org/api/admin/' + path, { method:'POST',body })
  request.headers.set('Content-Length', String(JSON.stringify(document).length + 5000))
  return edit(request,db,1)
}

test('draft edits stay private, reject stale writes and publish atomically with file removal', async () => {
  const db = localDatabase()
  const changed = {...sample, greeting:'Draft greeting'}
  const live = () => db.prepare("SELECT document FROM portfolio WHERE stage='published'").first().document
  assert.equal((await submit(db,changed,0,'draft','remove')).status,200)
  assert.equal(JSON.parse(live()).greeting,undefined)
  assert.equal((await submit(db,sample,0,'publish')).status,409)
  assert.equal(db.prepare('SELECT count(*) AS n FROM assets').first().n,1)
  assert.equal((await submit(db,changed,1,'publish')).status,200)
  assert.deepEqual(JSON.parse(live()),changed)
  assert.equal(db.prepare('SELECT count(*) AS n FROM assets').first().n,0)
})

test('bad links and fake PDFs fail without replacing data', async () => {
  const db = localDatabase()
  assert.equal((await submit(db,{...sample,certificateLinks:['javascript:alert()']},0)).status,400)
  const bad = new Blob(['not a PDF'],{type:'application/pdf'})
  assert.equal((await submit(db,sample,0,'publish',bad)).status,400)
  const good = new Blob([readFileSync('public/sample-resume.pdf')],{type:'application/pdf'})
  assert.equal((await submit(db,sample,0,'publish',good)).status,200)
})

test('backup reads are stage-specific, revision guarded and return original bytes', async () => {
  const db=localDatabase()
  const get=params=>edit(new Request('https://example.org/api/admin/backup?'+params),db,1)
  assert.equal((await get('stage=unknown')).status,400)
  assert.equal((await get('stage=draft&slot=other')).status,400)
  await submit(db,{...sample,greeting:'Private'},0)
  assert.equal((await (await get('stage=draft')).json()).content.greeting,'Private')
  assert.equal((await (await get('stage=published')).json()).content.greeting,undefined)
  assert.equal((await get('stage=draft&slot=resume&revision=0')).status,409)
  const pdf=await get('stage=draft&slot=resume&revision=1')
  assert.equal(pdf.headers.get('cache-control'),'no-store')
  assert.deepEqual(new Uint8Array(await pdf.arrayBuffer()),new Uint8Array(readFileSync('public/sample-resume.pdf')))
})
