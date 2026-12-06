import React, { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDownUp } from 'lucide-react'

import { getRunner } from '../../shared/lutangai/runners'
import { getTrack, FINAL_STRETCH_SURFACES, MAP_SIZE } from '../../shared/lutangai/maps'
import { Trail } from '../../shared/lutangai/Trail'

type Pose = 'poster' | 'ceiling' | 'floor'
type Streak = { id: number; fromY: number; toY: number }

/**
 * Final Stretch, edge to edge, with Ember standing on its real floor and ceiling. The scene is laid out with
 * the same maths as `object-cover`, so the runner lines up with the painted steel at every size. The camera
 * never moves: only Ember does.
 */
export function FlipStage({ className = '' }: { className?: string }) {
  const ember = getRunner('ember')
  const track = getTrack('final-stretch')
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [pose, setPose] = useState<Pose>('poster')
  const [streaks, setStreaks] = useState<Streak[]>([])
  const nextId = useRef(0)
  const reduced = !!useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const g = scene(size.w, size.h)

  const flip = () => {
    // from the poster she is rising, so the first flip lands her on the ceiling
    const next: Pose = pose === 'ceiling' ? 'floor' : 'ceiling'
    if (!reduced && g.ready) {
      const id = nextId.current++
      setStreaks((s) => [...s.slice(-2), { id, fromY: g.bodyY(pose), toY: g.bodyY(next) }])
    }
    setPose(next)
  }

  const feet = g.feet()
  const status =
    pose === 'poster' ? 'Ember is mid-flip, rising from the floor toward the ceiling' : `Ember is running on the ${pose === 'ceiling' ? 'ceiling' : 'floor'}`

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      {/* the race scene */}
      <img
        src={track.image}
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover select-none"
        style={{ objectPosition: `${g.px * 100}% ${g.py * 100}%` }}
      />
      {/* darken only the left, where the headline reads */}
      <div aria-hidden className="absolute inset-0 hidden bg-linear-to-r from-night/92 via-night/65 via-30% to-night/0 to-58% lg:block" />
      {/* on phones the headline sits above: blend the scene's top edge into it */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-10 bg-linear-to-b from-night to-night/0 lg:hidden" />

      {g.ready && (
        <div className="absolute inset-0" role="img" aria-label="Ember flips gravity between the floor and the spiked ceiling of Final Stretch">
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            {/* the poster trail: from the takeoff on the floor up to her shoes */}
            <motion.g initial={false} animate={{ opacity: pose === 'poster' ? 1 : 0 }} transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}>
              <Trail
                colors={ember.trailColors}
                from={{ x: g.takeoffX, y: g.floor - 2 }}
                ctrl={{ x: feet.x - g.W * 0.55, y: g.floor - g.gap * 0.06 }}
                to={{ x: feet.x - g.W * 0.08, y: feet.y - g.H * 0.03 }}
                width={g.W * 0.36}
              />
            </motion.g>

            {/* each flip leaves a short trail that burns off */}
            {streaks.map((s) => (
              <motion.g
                key={s.id}
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.28, delay: 0.12, ease: 'easeOut' }}
                onAnimationComplete={() => setStreaks((all) => all.filter((x) => x.id !== s.id))}
              >
                <Trail
                  colors={ember.trailColors}
                  from={{ x: g.cx - g.W * 1.15, y: s.fromY }}
                  ctrl={{ x: g.cx - g.W * 0.5, y: s.fromY }}
                  to={{ x: g.cx - g.W * 0.2, y: s.toY }}
                  width={g.W * 0.26}
                />
              </motion.g>
            ))}
          </svg>

          {/* Ember: moved by her centre, flipped around it */}
          <motion.div
            className="absolute top-0 left-0"
            initial={false}
            animate={{ x: g.cx - g.W / 2, y: g.centerY(pose) - g.H / 2 }}
            transition={reduced ? { duration: 0 } : { duration: 0.26, ease: [0.65, 0, 0.35, 1] }}
          >
            <motion.img
              src={ember.art}
              alt=""
              draggable={false}
              className="block object-contain select-none [image-rendering:auto]"
              style={{ width: g.W, height: g.H }}
              initial={false}
              animate={{ scaleY: pose === 'ceiling' ? -1 : 1, rotate: pose === 'poster' ? POSTER_TILT : 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            />
          </motion.div>
        </div>
      )}

      {/* the control sits on the steel under the floor, so it never covers a hazard */}
      {g.ready && (
        <div
          className="absolute z-10 -translate-x-1/2"
          style={{
            left: Math.min(Math.max(g.cx, Math.min(88, g.w / 2)), Math.max(g.w - Math.min(88, g.w / 2), Math.min(88, g.w / 2))),
            top: Math.min(g.floor + Math.min(48, Math.max(8, (g.h - g.floor) * 0.3)), g.h - 56),
          }}
        >
          <button
            type="button"
            onClick={flip}
            className="group outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span className="font-display flex h-10 items-center gap-1.5 rounded-[3px] border-2 border-accent bg-night/90 px-3 text-sm font-bold tracking-wide whitespace-nowrap text-text uppercase transition-[transform,background-color] duration-100 ease-out group-hover:bg-night group-active:scale-[0.95] sm:h-12 sm:gap-2 sm:px-4 sm:text-lg">
              <ArrowDownUp className="h-4 w-4 text-accent sm:h-5 sm:w-5" aria-hidden />
              Flip gravity
            </span>
          </button>
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {status}
      </span>
    </div>
  )
}

const POSTER_TILT = -22
/** Ember's art is 1043×1143; her shoes' soles sit 46% of its height below the centre. */
const ART = { w: 1043, h: 1143, feet: { dx: 0.03, dy: 0.46 } }
/** Where Ember runs on the painting, in its own pixels: between the spikes and the finish gate. */
const EMBER_MAP_X = 1225

function scene(w: number, h: number) {
  const wide = w >= 1024
  const px = wide ? 0.75 : 1
  const py = 0.4
  const s = Math.max(w / MAP_SIZE.w, h / MAP_SIZE.h)
  const ox = (w - MAP_SIZE.w * s) * px
  const oy = (h - MAP_SIZE.h * s) * py
  const ceiling = oy + FINAL_STRETCH_SURFACES.ceiling * MAP_SIZE.h * s
  const floor = oy + FINAL_STRETCH_SURFACES.floor * MAP_SIZE.h * s
  const gap = floor - ceiling
  const H = gap * (wide ? 0.74 : 0.78)
  const W = (H * ART.w) / ART.h
  const cx = ox + EMBER_MAP_X * s
  const centerY = (p: Pose) => (p === 'ceiling' ? ceiling + H * ART.feet.dy : p === 'floor' ? floor - H * ART.feet.dy : (ceiling + floor) / 2 - gap * 0.02)
  const t = (POSTER_TILT * Math.PI) / 180
  return {
    ready: w > 0 && h > 0,
    w,
    h,
    px,
    py,
    floor,
    gap,
    W,
    H,
    cx,
    centerY,
    takeoffX: Math.max(6, cx - W * 1.7),
    /** the soles of her shoes in the poster, after the tilt */
    feet: () => {
      const dx = ART.feet.dx * W
      const dy = ART.feet.dy * H
      return { x: cx + dx * Math.cos(t) - dy * Math.sin(t), y: centerY('poster') + dx * Math.sin(t) + dy * Math.cos(t) }
    },
    /** the middle of her body, where flip trails attach */
    bodyY: (p: Pose) => centerY(p),
  }
}

