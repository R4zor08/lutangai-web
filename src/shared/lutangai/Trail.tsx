import React from 'react'

export type Pt = { x: number; y: number }

/**
 * A runner's trail along a curve: it tapers from a point at `from` to full width at `to`, in three burning
 * layers, with a few loose embers. Drawn in whatever units the surrounding SVG uses.
 */
export function Trail({
  colors,
  from,
  ctrl,
  to,
  width,
  emberScale = 1,
}: {
  colors: string[]
  from: Pt
  ctrl: Pt
  to: Pt
  width: number
  /** grows the loose embers, for an SVG drawn in large units */
  emberScale?: number
}) {
  const pts = sampleQuad(from, ctrl, to, 32)
  return (
    <g>
      <path d={tapered(pts, width, 0)} fill={colors[0]} />
      <path d={tapered(pts, width * 0.62, 0.25)} fill={colors[1]} />
      <path d={tapered(pts, width * 0.28, 0.5)} fill={colors[2]} />
      {EMBERS.map(([at, side, sz], i) => {
        const p = pts[Math.round(at * (pts.length - 1))]
        const off = side * width * (0.25 + at * 0.55)
        const s = sz * emberScale
        return <rect key={i} x={p.x - s / 2} y={p.y + off - s / 2} width={s} height={s} fill={colors[i % colors.length]} />
      })}
    </g>
  )
}

export function sampleQuad(a: Pt, c: Pt, b: Pt, n: number): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    const u = 1 - t
    return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }
  })
}

/** A closed outline around the curve, a point at `start` (0–1 along it) widening to `w1` at its end. */
function tapered(pts: Pt[], w1: number, start: number) {
  const seg = pts.slice(Math.floor(start * (pts.length - 1)))
  const left: Pt[] = []
  const right: Pt[] = []
  seg.forEach((p, i) => {
    const a = seg[Math.max(0, i - 1)]
    const b = seg[Math.min(seg.length - 1, i + 1)]
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const half = (w1 * Math.pow(i / (seg.length - 1), 1.3)) / 2
    left.push({ x: p.x - ((b.y - a.y) / len) * half, y: p.y + ((b.x - a.x) / len) * half })
    right.push({ x: p.x + ((b.y - a.y) / len) * half, y: p.y - ((b.x - a.x) / len) * half })
  })
  const all = [...left, ...right.reverse()]
  return `M${all.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')} Z`
}

/** [position along the trail, side, size] for loose embers: fixed, so a still frame is the same every time. */
const EMBERS: [number, number, number][] = [
  [0.35, -1, 3],
  [0.5, 1, 4],
  [0.62, -1, 5],
  [0.74, 1, 4],
  [0.82, -1.2, 6],
  [0.9, 1.3, 5],
]
