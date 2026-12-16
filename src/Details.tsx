import type { CSSProperties } from 'react'
import { publication } from './publication'
import { useEffect, useRef } from 'react'

const symbols = {
  resistor: 'M2 32h12l4-8 7 16 7-16 7 16 7-16 4 8h12',
  capacitor: 'M32 4v23m-15 0h30m-30 10h30M32 37v23',
  diode: 'M2 32h60M21 19v26l22-13ZM43 19v26',
  transistor: 'M2 32h22m0-16v32m0-21 21-14V2M24 37l21 14v11M34 50l11 1-5-10',
  chip: 'M12 12h40v40H12zM19 19h4M20 4v8m12-8v8m12-8v8M20 52v8m12-8v8m12-8v8M4 20h8m-8 12h8m-8 12h8M52 20h8m-8 12h8m-8 12h8',
  ground: 'M32 6v27M11 33h42M18 42h28M25 51h14',
  trace: 'M15 46h10l28-28M15 46a6 6 0 1 1-12 0 6 6 0 1 1 12 0M53 18a5 5 0 1 1 10 0 5 5 0 1 1-10 0',
  node: 'M59 32a27 27 0 1 1-54 0 27 27 0 1 1 54 0',
  cross: 'M4 32h56M32 4v56',
  square: 'M6 6h52v52H6z',
  triangle: 'M5 54 32 8l27 46Z',
}

// Positions are relative to the Home workspace. Sizes stay independent of its aspect ratio.
type Mark = [keyof typeof symbols, number, number, number, number]
const desktop: Mark[] = [
  ['cross', 50, 56, 12, .14], ['square', 84, 73, 14, .15],
  ['square', 5, 18, 13, .13], ['capacitor', 20, 24, 40, .14], ['transistor', 39, 20, 44, .16],
  ['resistor', 12, 40, 57, .14], ['node', 30, 38, 10, .18], ['cross', 44, 47, 17, .17],
  ['cross', 9, 6, 13, .16], ['trace', 33, 6, 33, .12], ['node', 51, 12, 10, .22],
  ['resistor', 69, 14, 82, .19], ['cross', 80, 7, 16, .12], ['diode', 92, 21, 57, .21],
  ['square', 57, 30, 14, .13], ['chip', 77, 39, 58, .19], ['node', 95, 44, 12, .15],
  ['capacitor', 61, 49, 46, .2], ['cross', 68, 61, 12, .15], ['trace', 89, 58, 49, .14],
  ['node', 5, 65, 9, .17], ['diode', 22, 67, 48, .14], ['cross', 38, 60, 15, .18],
  ['transistor', 48, 75, 54, .19], ['resistor', 76, 79, 66, .15],
  ['capacitor', 11, 86, 54, .17], ['triangle', 30, 89, 18, .15],
  ['node', 58, 92, 12, .15], ['ground', 93, 89, 40, .18],
]
const mobile: Mark[] = [
  ['node', 48, 9, 10, .16],
  ['trace', 24, 14, 28, .13], ['capacitor', 85, 18, 36, .17],
  ['square', 13, 26, 12, .13], ['resistor', 59, 29, 49, .14], ['node', 32, 40, 10, .16],
  ['cross', 12, 3, 11, .14], ['diode', 76, 3.5, 38, .18],
  ['cross', 75, 44, 12, .18],
  ['capacitor', 12, 48, 42, .18], ['resistor', 47, 55, 60, .19],
  ['chip', 83, 64, 44, .17], ['node', 29, 68, 12, .16], ['trace', 8, 76, 30, .14],
  ['transistor', 50, 80, 43, .2], ['triangle', 90, 86, 16, .16],
  ['diode', 19, 92, 48, .16], ['cross', 69, 95, 14, .14],
]

export function Artwork({ home, paused }: { home: boolean, paused: boolean }) {
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const art = layer.current
    const area = art?.parentElement
    if (!art || !area || paused) return
    const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const icons = Array.from(art.querySelectorAll('svg'))
    let frame = 0
    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      for (const icon of icons) icon.style.removeProperty('--offset')
    }
    function move(event: PointerEvent) {
      if (!enabled.matches || event.pointerType !== 'mouse' || !art) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const bounds = art.getBoundingClientRect()
        // Measure the original anchors, independent of drift and cursor displacement.
        for (const icon of icons) {
          const dx = bounds.left + bounds.width * parseFloat(icon.style.left) / 100 - event.clientX
          const dy = bounds.top + bounds.height * parseFloat(icon.style.top) / 100 - event.clientY
          const distance = Math.hypot(dx, dy)
          if (distance >= 150) {
            icon.style.removeProperty('--offset')
            continue
          }
          const scale = 12 * (1 - distance / 150) ** 2 / Math.max(distance, 20)
          icon.style.setProperty('--offset', `translate(${dx * scale}px, ${dy * scale}px)`)
        }
      })
    }
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerleave', reset)
    enabled.addEventListener('change', reset)
    return () => {
      reset()
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerleave', reset)
      enabled.removeEventListener('change', reset)
    }
  }, [paused, home])
  return <div ref={layer} className="art" style={{'--float':publication.motion?.intensity ?? 1,'--speed':publication.motion?.speed ?? 1} as CSSProperties} aria-hidden="true">
    {[desktop, mobile].map((marks, group) => (
      <div key={group}>
        {marks.map(([name, x, y, size, opacity]) =>
          <svg key={name + x} viewBox="0 0 64 64" fill="none" stroke="currentColor"
            style={{ left: x + '%', top: y + '%', width: size, height: size, opacity: home ? opacity : opacity - 0.04 }}>
            <path d={symbols[name]} vectorEffect="non-scaling-stroke" strokeWidth={size > 40 ? 1.6 : 1.3} />
          </svg>
        )}
      </div>
    ))}
  </div>
}

export function Cursor() {
  const cursor = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = cursor.current!
    const hide = () => {
      document.body.classList.remove('custom')
      node.hidden = true
    }
    function move(event: PointerEvent) {
      const target = event.target
      if (event.pointerType !== 'mouse' || !(target instanceof Element) ||
        target.closest('input, textarea, [contenteditable], :disabled')) return hide()
      document.body.classList.add('custom')
      node.hidden = false
      node.style.transform = `translate(${event.clientX}px,${event.clientY}px)`
      node.classList.toggle('small', !!target.closest('button,a,[role=option]'))
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      hide()
    }
  }, [])
  return <div hidden ref={cursor} className="cursor" aria-hidden="true" />
}
