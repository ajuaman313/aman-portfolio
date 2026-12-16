import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Buffer } from 'node:buffer'

test('storage rejects unsupported slots, wrong signatures and oversize files', () => {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync('migrations/0001_portfolio.sql', 'utf8'))
  db.exec("INSERT INTO portfolio(stage,document) VALUES ('published','{}'), ('draft','{}')")
  const insert = db.prepare("INSERT INTO assets VALUES ('published',?,?,?)")
  for (const [slot, mime, signature, limit] of [
    ['portrait','image/png','89504e470d0a1a0a',500000],
    ['resume','application/pdf','255044462d',1500000],
  ]) {
    const bytes = Buffer.alloc(limit + 1)
    assert.throws(() => insert.run(slot, mime, bytes.subarray(0, limit)), /CHECK/)
    bytes.write(signature, 'hex')
    assert.throws(() => insert.run(slot, mime, bytes), /CHECK/)
    assert.throws(() => insert.run('project', mime, bytes.subarray(0, limit)), /CHECK/)
    insert.run(slot, mime, bytes.subarray(0, limit))
  }
  db.close()
})

import { assembleAsset, splitAsset, limits } from '../src/assets.ts'

test('migration preserves legacy files and separates stages', () => {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync('migrations/0001_portfolio.sql', 'utf8'))
  db.exec("INSERT INTO portfolio(stage,document) VALUES ('published','{}'), ('draft','{}')")
  const legacy = Buffer.alloc(1500000, 32)
  legacy.write('%PDF-')
  db.prepare("INSERT INTO assets VALUES ('published','resume','application/pdf',?)").run(legacy)
  db.prepare("INSERT INTO assets VALUES ('draft','resume','application/pdf',?)").run(legacy.subarray(0, 10))
  db.exec(readFileSync('migrations/0002_chunk_assets.sql', 'utf8'))
  const rows = db.prepare("SELECT data FROM assets WHERE stage='published' ORDER BY part").all()
  assert.deepEqual(Buffer.concat(rows.map(row => row.data)), legacy)
  assert.equal(db.prepare("SELECT length(data) AS n FROM assets WHERE stage='draft'").get().n, 10)
  db.close()
})

test('chunked storage enforces file limits and rejects incomplete results', async () => {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync('migrations/0001_portfolio.sql', 'utf8'))
  db.exec(readFileSync('migrations/0002_chunk_assets.sql', 'utf8'))
  db.exec("INSERT INTO portfolio(stage,document) VALUES ('published','{}')")
  const insert = db.prepare("INSERT INTO assets VALUES ('published',?,?,?,?,?)")
  for (const [slot, mime, signature] of [
    ['portrait','image/jpeg','ffd8ff'], ['resume','application/pdf','255044462d'],
  ]) {
    const size = limits[slot]
    const bytes = Buffer.alloc(size, 42)
    bytes.write(signature, 'hex')
    assert.throws(() => splitAsset(slot, Buffer.alloc(size + 1)), RangeError)
    const chunks = splitAsset(slot, bytes)
    assert.throws(() => insert.run(slot, mime, 0, size + 1, chunks[0]), /CHECK/)
    assert.throws(() => insert.run(slot, mime, 0, size, chunks[1]), /CHECK/)
    chunks.forEach((chunk, index) => insert.run(slot, mime, index, size, chunk))
    const rows = db.prepare('SELECT part,size,mime,hex(data) AS encoded FROM assets WHERE slot=? ORDER BY part').all(slot)
    assert.throws(() => assembleAsset(slot, rows.slice(1)), /Incomplete/)
    const file = assembleAsset(slot, rows)
    assert.deepEqual(Buffer.from(await file.arrayBuffer()), bytes)
  }
  db.close()
})
