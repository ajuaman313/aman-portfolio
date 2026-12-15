export const partSize = 500_000
export const limits = { portrait: 5_000_000, resume: 10_000_000 }
type Slot = keyof typeof limits

// Pass validated file bytes to this helper before an atomic D1 batch.
export function splitAsset(slot: Slot, bytes: Uint8Array) {
  if (!bytes.length || bytes.length > limits[slot]) throw new RangeError('Invalid file size')
  return Array.from({ length: Math.ceil(bytes.length / partSize) }, (_, part) =>
    bytes.slice(part * partSize, (part + 1) * partSize))
}

export type Part = { part: number, size: number, mime: string, encoded: string }

// Workers supports native hex decoding. Node 24 needs a portable fallback.
function decode(hex: string) {
  const native = (Uint8Array as typeof Uint8Array & {
    fromHex?: (value: string) => Uint8Array<ArrayBuffer>
  }).fromHex
  if (native) return native(hex)
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return bytes
}

export function assembleAsset(slot: Slot, parts: Part[]) {
  const { size, mime } = parts[0]
  if (size < 1 || size > limits[slot] || parts.length !== Math.ceil(size / partSize))
    throw new Error('Incomplete asset')
  const data = parts.map((row, index) => {
    if (row.part !== index || row.size !== size || row.mime !== mime ||
        row.encoded.length !== 2 * Math.min(partSize, size - index * partSize))
      throw new Error('Invalid part')
    return decode(row.encoded)
  })
  return new Blob(data, { type: mime })
}
