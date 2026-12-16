import type { Environment, Statement } from './auth.ts'
import { validPortfolio } from '../src/model.ts'
import { assembleAsset, type Part, limits, splitAsset } from '../src/assets.ts'

type DB = Environment['DB']
const headers = { 'Cache-Control': 'no-store' }
const error = (message: string, status = 400) => Response.json({ message }, { status, headers })
const slots = ['portrait', 'resume'] as const

// Inspect the actual container as well as the supplied MIME type.
export function fileType(slot: keyof typeof limits, data: Uint8Array) {
  if (!data.length || data.length > limits[slot]) return
  const view = new DataView(data.buffer, data.byteOffset, data.length)
  const ascii = (start: number, end?: number) => new TextDecoder().decode(data.subarray(start, end))
  if (slot === 'resume') {
    if (/^%PDF-[12]\.\d/.test(ascii(0, 8)) && /startxref\s+\d+\s+%%EOF\s*$/.test(ascii(-1024)))
      return 'application/pdf'
    return
  }
  const fits = (w: number, h: number) => w > 0 && h > 0 && w * h <= 25_000_000
  if (data.length >= 57 && view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a &&
      view.getUint32(8) === 13 && ascii(12,16) === 'IHDR' && fits(view.getUint32(16), view.getUint32(20))) {
    let image = false
    for (let i = 8; i + 12 <= data.length;) {
      const type = view.getUint32(i + 4)
      const size = view.getUint32(i)
      i += size + 12
      if (type === 0x49444154 && size) image = true
      if (type === 0x49454e44 && !size && image && i === data.length) return 'image/png'
    }
  }
  if (data.length > 16 && view.getUint16(0) === 0xffd8 && view.getUint16(data.length - 2) === 0xffd9) {
    let dimensions = false
    for (let i = 2; i + 9 <= data.length && data[i] === 255;) {
      const marker = data[i + 1]
      const size = view.getUint16(i + 2)
      if (size < 2 || i + 2 + size >= data.length - 2) return
      if ([192,193,194].includes(marker)) dimensions = fits(view.getUint16(i+5), view.getUint16(i+7))
      if (marker === 218 && dimensions) return 'image/jpeg'
      i += size + 2
    }
  }
}

function hex(bytes: Uint8Array) {
  if ('toHex' in bytes && typeof bytes.toHex === 'function') return bytes.toHex() as string
  const table = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2,'0'))
  return Array.from(bytes, byte => table[byte]).join('')
}

async function draft(db: DB, stage='draft') {
  return db.prepare(`SELECT document,revision,
    (SELECT size FROM assets WHERE stage=? AND slot='portrait' AND part=0) portrait,
    (SELECT size FROM assets WHERE stage=? AND slot='resume' AND part=0) resume
    FROM portfolio WHERE stage=?`).bind(stage,stage,stage).first<{document:string,revision:number,portrait:number|null,resume:number|null}>()
}

export async function edit(request: Request, db: DB, until: number) {
  const path = new URL(request.url).pathname
  if (path === '/api/admin/backup') {
    if (request.method !== 'GET') return error('Method not allowed',405)
    const params = new URL(request.url).searchParams
    const stage = params.get('stage')
    if (stage !== 'draft' && stage !== 'published') return error('Invalid stage.')
    const meta = await draft(db,stage)
    if (!meta) return error('No saved version.',404)
    const slot = params.get('slot')
    if (!slot) {
      const { document,...sizes } = meta
      return Response.json({...sizes,content:JSON.parse(document),until},{headers})
    }
    if (slot !== 'portrait' && slot !== 'resume') return error('Invalid slot.')
    if (params.get('revision') !== String(meta.revision)) return error('Content changed.',409)
    const { results } = await db.prepare(`SELECT part,size,mime,hex(data) AS encoded
      FROM assets WHERE stage=? AND slot=? AND EXISTS
      (SELECT 1 FROM portfolio WHERE stage=? AND revision=?) ORDER BY part`)
      .bind(stage,slot,stage,meta.revision).all<Part>()
    if (!results.length) return error('File missing or changed.',409)
    const file = assembleAsset(slot,results)
    return new Response(file,{headers:{...headers,'Content-Type':file.type,
      'Content-Disposition':'attachment','X-Content-Type-Options':'nosniff'}})
  }
  const publish = path === '/api/admin/publish'
  if (!publish && path !== '/api/admin/draft') return error('Unknown route',404)
  const current = await draft(db)
  if (!current) return error('Initialize the draft database first.',503)
  if (!publish && request.method === 'GET') {
    const { document, ...meta } = current
    return Response.json({ ...meta, content: JSON.parse(document), until }, { headers })
  }
  if (request.method !== 'POST') return error('Method not allowed',405)
  const length = Number(request.headers.get('content-length'))
  if (!length || length > 15_510_000) return error('Invalid request size.',413)
  const form = await request.formData().catch(() => null)
  if (!form || [...form.keys()].some(key => !['revision','document',...slots].includes(key) || form.getAll(key).length !== 1))
    return error('Invalid form.')
  const conflict = () => error('A newer draft exists. Reload before editing again.',409)
  if (form.get('revision') !== String(current.revision)) return conflict()
  const document = form.get('document')
  if (typeof document !== 'string' || new TextEncoder().encode(document).length > 500000)
    return error('Portfolio text must fit within 500 KB.')
  let content: unknown
  try { content = JSON.parse(document) } catch { return error('Invalid document.') }
  if (!validPortfolio(content)) return error('Check email, links, unique project slugs and percentages.')
  if (publish && (!content.profile.name.trim() || !content.profile.title.trim() ||
      content.projects.some(p => !p.title.trim()))) return error('Name, title and project titles are required.')
  // A concurrent edit violates the revision CHECK and rolls the entire batch back.
  const writes: Statement[] = [db.prepare(`UPDATE portfolio SET document=?,
    revision=CASE WHEN revision=? THEN revision+1 ELSE -1 END WHERE stage='draft'`)
    .bind(document, current.revision)]
  for (const slot of slots) {
    const file = form.get(slot)
    if (file === null) continue
    writes.push(db.prepare("DELETE FROM assets WHERE stage='draft' AND slot=?").bind(slot))
    if (file === 'remove') continue
    if (typeof file === 'string' || file.size > limits[slot]) return error('Invalid file size.')
    const bytes = new Uint8Array(await file.arrayBuffer())
    const mime = fileType(slot, bytes)
    if (!mime || mime !== file.type) return error('Invalid ' + slot + ' file. Check the format and dimensions.')
    splitAsset(slot, bytes).forEach((chunk, part) => writes.push(
      db.prepare("INSERT INTO assets VALUES ('draft',?,?,?,?,unhex(?))")
        .bind(slot,mime,part,file.size,hex(chunk))))
  }
  if (publish) {
    writes.push(db.prepare("INSERT OR REPLACE INTO portfolio(stage,document,revision) SELECT 'published',document,revision FROM portfolio WHERE stage='draft'"),
      db.prepare("DELETE FROM assets WHERE stage='published'"),
      db.prepare("INSERT INTO assets SELECT 'published',slot,mime,part,size,data FROM assets WHERE stage='draft'"))
  }
  try { await db.batch(writes) } catch {
    if ((await draft(db))?.revision !== current.revision) return conflict()
    return error('Save failed. Check your files and try again.',503)
  }
  return Response.json({ revision: current.revision + 1, until }, { headers })
}
