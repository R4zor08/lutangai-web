import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { RotateCcw, Play, Zap, Swords } from 'lucide-react'

import { FIRST_RUN, getTrack, MAP_SIZE } from '../../shared/lutangai/maps'
import { getRunner } from '../../shared/lutangai/runners'
import { Trail } from '../../shared/lutangai/Trail'

export type ControlMode = 'mobile' | 'keyboard'
export type Move = 'flip' | 'sprint' | 'skill'

/**
 * A short, playable stretch of First Run. Ember approaches the row of floor spikes; tapping the track (or
 * Space) flips gravity, a second tap reverses it again. Past the spikes a skill orb lights Skill, which
 * Uppercuts Dash running ahead; Sprint bursts forward when its meter is full. The world is drawn in the
 * artwork's own pixels, and Sprint and Skill sit on the steel under the floor, so they never cover Ember or a
 * hazard. With reduced motion, Ember holds still poses on the floor and on the ceiling.
 */
export function PracticeRun({ mode, onUse }: { mode: ControlMode; onUse?: (m: Move) => void }) {
  const ember = getRunner('ember')
  const dash = getRunner('dash')
  const track = getTrack('first-run')
  const reduced = !!useReducedMotion()

  const frameRef = useRef<HTMLDivElement>(null)
  const sim = useRef<Sim>(fresh(false))
  const raf = useRef(0)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [, setTick] = useState(0)
  const redraw = useCallback(() => setTick((n) => n + 1), [])

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // the loop runs only while a run is on; every input acts on the next frame, so nothing ever queues
  const loop = useCallback(() => {
    cancelAnimationFrame(raf.current)
    let last = performance.now()
    const frame = (now: number) => {
      const s = sim.current
      step(s, Math.min(0.05, (now - last) / 1000))
      last = now
      redraw()
      if (s.phase === 'running') raf.current = requestAnimationFrame(frame)
    }
    raf.current = requestAnimationFrame(frame)
  }, [redraw])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  // switching motion preference mid-run starts over in the right mode
  useEffect(() => {
    cancelAnimationFrame(raf.current)
    sim.current = fresh(reduced)
    redraw()
  }, [reduced, redraw])

  const start = () => {
    sim.current = fresh(reduced)
    sim.current.phase = 'running'
    redraw()
    loop()
    frameRef.current?.focus({ preventScroll: true })
  }

  const flip = () => {
    const s = sim.current
    if (s.phase !== 'running') return
    s.g = s.g === 1 ? -1 : 1
    if (s.reduced) {
      // still frames: floor pose before the spikes, ceiling pose above them
      s.y = s.g === 1 ? FIRST_RUN.floor : FIRST_RUN.ceiling
      s.x = s.g === 1 ? STILL.floorX : STILL.ceilingX
      if (s.g === -1 && s.orb === 'out') {
        s.orb = 'held'
        pop(s, 'Skill orb', STILL.ceilingX, FIRST_RUN.ceiling + 120)
      }
    } else {
      // a light kick toward the new surface; a second tap simply turns her around mid-air
      s.vy = s.vy * 0.25 + s.g * KICK
    }
    s.flipped = true
    onUse?.('flip')
    redraw()
  }

  const sprint = () => {
    const s = sim.current
    if (s.phase !== 'running') return
    if (s.meter < 1) {
      pop(s, 'Charging', s.x, bodyY(s), true)
    } else {
      s.meter = 0
      s.sprintUntil = s.t + SPRINT.time
      s.sprinted = true
      pop(s, 'Sprint', s.x, bodyY(s))
      onUse?.('sprint')
    }
    redraw()
  }

  const skill = () => {
    const s = sim.current
    if (s.phase !== 'running') return
    if (s.orb !== 'held') {
      pop(s, s.orb === 'used' ? 'Used' : 'No orb yet', s.x, bodyY(s), true)
    } else {
      s.orb = 'used'
      const r = s.rival
      if (r.hitAt === null && Math.abs(r.x - s.x) < UPPERCUT_REACH) {
        r.hitAt = s.t
        pop(s, 'Uppercut!', r.x, FIRST_RUN.ceiling + 110)
        if (s.reduced) {
          s.phase = 'over'
          s.result = 'win'
        }
      } else {
        pop(s, 'Out of reach', s.x, bodyY(s), true)
      }
      onUse?.('skill')
    }
    redraw()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const onButton = (e.target as HTMLElement).tagName === 'BUTTON'
    if (e.key === ' ' || e.code === 'Space') {
      if (onButton) return
      e.preventDefault()
      if (!e.repeat) flip()
    } else if (e.key === 'Shift') {
      if (!e.repeat) sprint()
    } else if (e.key === 'e' || e.key === 'E') {
      if (!e.repeat) skill()
    }
  }

  // -- the camera: a fixed band of the artwork, following Ember sideways
  const s = sim.current
  const viewW = size.h > 0 ? (VIEW.h * size.w) / size.h : VIEW.h * 1.6
  const camX = clamp(s.x - viewW * 0.3, 0, MAP_SIZE.w - viewW)
  const floorPct = ((FIRST_RUN.floor - VIEW.y) / VIEW.h) * 100
  const strip = 100 - floorPct

  const sprinting = s.t < s.sprintUntil
  const onSurface = s.y >= FIRST_RUN.floor - 0.5 || s.y <= FIRST_RUN.ceiling + 0.5
  const bob = !s.reduced && s.phase === 'running' && onSurface ? Math.sin(s.t * 22) * 3 : 0
  const upright = s.g === 1 ? 1 : -1
  const cy = bodyY(s)
  const trailLen = sprinting ? 260 : 110

  const coach = coaching(s, mode)
  const keys = mode === 'keyboard'

  return (
    <div>
      {/* the coach: one instruction at a time, never on top of the track */}
      <p aria-live="polite" className="font-display mb-3 flex min-h-7 items-center text-xl leading-tight font-bold tracking-wide uppercase sm:text-2xl">
        {coach}
      </p>

      <div
        ref={frameRef}
        tabIndex={0}
        role="group"
        aria-roledescription="practice run"
        aria-label={keys ? 'Practice run. Space flips, Shift sprints, E uses Skill.' : 'Practice run. Tap the track to flip.'}
        onKeyDown={onKeyDown}
        onClick={flip}
        className="relative aspect-[3/2] w-full cursor-pointer touch-manipulation overflow-hidden rounded-[3px] bg-ink ring-1 ring-white/10 outline-none select-none focus-visible:ring-2 focus-visible:ring-accent sm:aspect-[16/9] [-webkit-tap-highlight-color:transparent]"
      >
        {size.w > 0 && (
          <svg viewBox={`${camX} ${VIEW.y} ${viewW} ${VIEW.h}`} className="absolute inset-0 h-full w-full" aria-hidden>
            <image href={track.image} x={0} y={0} width={MAP_SIZE.w} height={MAP_SIZE.h} preserveAspectRatio="none" />

            {/* the finish line */}
            <FinishLine x={FINISH} />

            {/* the skill orb, hanging under the ceiling */}
            {s.orb === 'out' && (
              <g transform={`translate(${s.reduced ? STILL.ceilingX : ORB_X} ${FIRST_RUN.ceiling + 52})`}>
                <circle r={s.reduced ? 22 : 22 + Math.sin(s.t * 7) * 2} fill="#ffc928" stroke="#11151b" strokeWidth={5} />
                <path d="M-6 -12 L6 -12 L-2 1 L8 1 L-6 16 L-2 4 L-9 4 Z" fill="#11151b" />
              </g>
            )}

            {/* Dash, running ahead on the ceiling, or knocked off it */}
            <Rival s={s} art={dash.art} />

            {/* Ember's trail: cosmetic, longer while sprinting */}
            {s.phase !== 'idle' && !(s.result === 'spiked') && (
              <Trail
                colors={ember.trailColors}
                from={{ x: s.x - trailLen, y: cy + upright * 8 }}
                ctrl={{ x: s.x - trailLen * 0.5, y: cy + upright * 4 }}
                to={{ x: s.x - RUNNER.w * 0.25, y: cy }}
                width={sprinting ? 58 : 40}
                emberScale={2}
              />
            )}

            {/* Ember */}
            <g transform={`translate(${s.x} ${s.y - upright * bob}) scale(1 ${upright}) rotate(${onSurface ? 0 : -8})`}>
              <image
                href={ember.art}
                x={-RUNNER.w / 2}
                y={-RUNNER.feet}
                width={RUNNER.w}
                height={RUNNER.h}
                opacity={s.result === 'spiked' ? 0.55 : 1}
              />
            </g>

            {/* words that pop off the action */}
            {s.pops.map((p) => {
              const k = s.reduced ? 0 : (s.t - p.t0) / POP_LIFE
              return (
                <text
                  key={p.id}
                  x={p.x}
                  y={p.y - k * 40}
                  textAnchor="middle"
                  opacity={1 - k * k}
                  fontFamily="'Barlow Condensed', sans-serif"
                  fontWeight={800}
                  fontStyle="italic"
                  fontSize={p.quiet ? 34 : 48}
                  fill={p.quiet ? '#ffffff' : '#ffc928'}
                  stroke="#11151b"
                  strokeWidth={8}
                  paintOrder="stroke"
                  style={{ textTransform: 'uppercase' }}
                >
                  {p.text}
                </text>
              )
            })}
          </svg>
        )}

        {/* Sprint and Skill: on the steel under the floor, lower right, clear of the track */}
        <div
          className="absolute right-2 flex gap-2 sm:right-3 sm:gap-3"
          style={{ bottom: `max(4px, calc((${strip}% - 48px) / 2))` }}
          onClick={(e) => e.stopPropagation()}
        >
          <ActionButton
            label="Sprint"
            keyHint={keys ? 'Shift' : undefined}
            Icon={Zap}
            fill={s.meter}
            lit={s.phase === 'running' && s.meter >= 1}
            disabled={s.phase !== 'running'}
            onPress={sprint}
          />
          <ActionButton
            label="Skill"
            keyHint={keys ? 'E' : undefined}
            Icon={Swords}
            fill={s.orb === 'held' ? 1 : 0}
            lit={s.phase === 'running' && s.orb === 'held'}
            disabled={s.phase !== 'running'}
            onPress={skill}
          />
        </div>

        {/* start and replay */}
        {s.phase !== 'running' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-night/55 p-4 text-center" onClick={(e) => e.stopPropagation()}>
            {s.phase === 'over' && (
              <p className="font-display text-4xl leading-none font-black uppercase italic sm:text-6xl">
                {s.result === 'win' ? <span className="text-accent">Win.</span> : s.result === 'lose' ? '2nd place' : 'Spiked'}
              </p>
            )}
            <button
              type="button"
              onClick={start}
              className="font-display flex h-12 items-center gap-2 rounded-[3px] bg-accent px-5 text-xl font-bold tracking-wide whitespace-nowrap text-ink uppercase outline-none transition-transform duration-100 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {s.phase === 'idle' ? <Play className="h-5 w-5 fill-current" aria-hidden /> : <RotateCcw className="h-5 w-5" aria-hidden />}
              {s.phase === 'idle' ? 'Try controls' : 'Replay'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/** A 48px-plus touch target that fires only its own action, with its meter along the bottom. */
function ActionButton({
  label,
  keyHint,
  Icon,
  fill,
  lit,
  disabled,
  onPress,
}: {
  label: string
  keyHint?: string
  Icon: React.ComponentType<{ className?: string }>
  fill: number
  lit: boolean
  disabled: boolean
  onPress: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation()
        onPress()
      }}
      aria-label={keyHint ? `${label} (${keyHint})` : label}
      className={`font-display relative flex h-11 min-w-11 touch-manipulation items-center justify-center gap-1 overflow-hidden rounded-[3px] border-2 px-2.5 text-sm font-bold tracking-wide whitespace-nowrap uppercase outline-none transition-[transform,background-color,border-color,color] duration-100 ease-out active:scale-[0.94] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:h-14 sm:gap-1.5 sm:px-4 sm:text-lg ${
        lit ? 'border-accent bg-accent text-ink' : 'border-[#5a6575] bg-night/90 text-text'
      }`}
    >
      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
      <span className="hidden min-[380px]:inline">{label}</span>
      {keyHint && <span className={`hidden text-sm sm:inline ${lit ? 'text-ink/70' : 'text-muted'}`}>{keyHint}</span>}
      {/* the meter */}
      {!lit && <span aria-hidden className="absolute bottom-0 left-0 h-1 bg-accent" style={{ width: `${fill * 100}%` }} />}
    </button>
  )
}

function Rival({ s, art }: { s: Sim; art: string }) {
  const r = s.rival
  const k = r.hitAt === null ? 0 : s.reduced ? 1 : (s.t - r.hitAt) / KNOCK_LIFE
  if (k >= 1) return null
  const bob = !s.reduced && s.phase === 'running' && r.hitAt === null ? Math.sin(s.t * 20 + 1) * 3 : 0
  // knocked: tumbles off the ceiling and falls back
  const y = FIRST_RUN.ceiling + bob + ease(k) * 240
  return (
    <g transform={`translate(${r.x} ${y}) scale(1 -1) rotate(${k * 300})`} opacity={1 - k}>
      <image href={art} x={-RIVAL.w / 2} y={-RIVAL.feet} width={RIVAL.w} height={RIVAL.h} />
    </g>
  )
}

function FinishLine({ x }: { x: number }) {
  const size = 18
  const rows = Math.ceil((FIRST_RUN.floor - FIRST_RUN.ceiling) / size)
  return (
    <g opacity={0.9}>
      {Array.from({ length: rows }, (_, i) =>
        [0, 1].map((c) => (
          <rect key={`${i}-${c}`} x={x + c * size} y={FIRST_RUN.ceiling + i * size} width={size} height={size} fill={(i + c) % 2 ? '#11151b' : '#ffffff'} />
        )),
      )}
    </g>
  )
}

// ---- the simulation, in the artwork's pixels and seconds

type Pop = { id: number; text: string; x: number; y: number; t0: number; quiet?: boolean }
type Sim = {
  reduced: boolean
  phase: 'idle' | 'running' | 'over'
  result: 'win' | 'lose' | 'spiked' | null
  t: number
  x: number
  /** Ember's soles: FIRST_RUN.floor on the floor, FIRST_RUN.ceiling on the ceiling */
  y: number
  vy: number
  /** gravity: 1 pulls to the floor, -1 to the ceiling */
  g: 1 | -1
  flipped: boolean
  sprinted: boolean
  sprintUntil: number
  meter: number
  orb: 'out' | 'held' | 'used' | 'missed'
  rival: { x: number; hitAt: number | null; finishedAt: number | null }
  pops: Pop[]
  nextPop: number
}

/** The band of First Run the frame shows: both surfaces, with the steel under the floor for the buttons. */
const VIEW = { y: 150, h: 650 }
const RUNNER = { w: (150 * 1043) / 1143, h: 150, feet: 150 * 0.96 }
const RIVAL = { w: (150 * 1110) / 1061, h: 150, feet: 150 * 0.97 }
const START_X = 800
const ORB_X = 1210
const FINISH = 1590
const STILL = { floorX: FIRST_RUN.spikes.from - 60, ceilingX: (FIRST_RUN.spikes.from + FIRST_RUN.spikes.to) / 2, rivalX: 1330 }

const SPEED = 170
/** before her first flip Ember jogs, so there's time to read the instruction */
const JOG = 0.3
const GRAVITY = 4200
const MAX_VY = 1400
const KICK = 320
const SPRINT = { time: 1, boost: 1.9, refill: 3.5 }
const RIVAL_SPEED = 112
const UPPERCUT_REACH = 520
const POP_LIFE = 0.7
const KNOCK_LIFE = 0.9

function fresh(reduced: boolean): Sim {
  return {
    reduced,
    phase: 'idle',
    result: null,
    t: 0,
    x: reduced ? STILL.floorX : START_X,
    y: FIRST_RUN.floor,
    vy: 0,
    g: 1,
    flipped: false,
    sprinted: false,
    sprintUntil: 0,
    meter: 1,
    orb: 'out',
    rival: { x: reduced ? STILL.rivalX : FIRST_RUN.spikes.to + 20, hitAt: null, finishedAt: null },
    pops: [],
    nextPop: 0,
  }
}

function step(s: Sim, dt: number) {
  s.t += dt
  if (s.meter < 1 && s.t >= s.sprintUntil) s.meter = Math.min(1, s.meter + dt / SPRINT.refill)
  s.pops = s.pops.filter((p) => s.t - p.t0 < (s.reduced ? 1.4 : POP_LIFE))
  if (s.reduced || s.phase !== 'running') return

  // gravity, between two surfaces
  s.vy = clamp(s.vy + GRAVITY * s.g * dt, -MAX_VY, MAX_VY)
  s.y += s.vy * dt
  if (s.y >= FIRST_RUN.floor) {
    s.y = FIRST_RUN.floor
    s.vy = 0
  } else if (s.y <= FIRST_RUN.ceiling) {
    s.y = FIRST_RUN.ceiling
    s.vy = 0
  }

  const speed = SPEED * (s.flipped ? 1 : JOG) * (s.t < s.sprintUntil ? SPRINT.boost : 1)
  s.x += speed * dt

  // the floor spikes
  if (s.y > FIRST_RUN.spikes.tip - 30 && s.x + 18 > FIRST_RUN.spikes.from && s.x - 18 < FIRST_RUN.spikes.to) {
    s.phase = 'over'
    s.result = 'spiked'
    return
  }

  // the orb hangs under the ceiling
  if (s.orb === 'out') {
    if (Math.abs(s.x - ORB_X) < 45 && s.y < FIRST_RUN.ceiling + 140) {
      s.orb = 'held'
      pop(s, 'Skill orb', ORB_X, FIRST_RUN.ceiling + 130)
    } else if (s.x > ORB_X + 45) s.orb = 'missed'
  }

  // Dash
  const r = s.rival
  if (r.hitAt === null) {
    r.x += RIVAL_SPEED * dt
    if (r.x >= FINISH && r.finishedAt === null) r.finishedAt = s.t
  } else r.x -= 50 * dt

  if (s.x >= FINISH) {
    s.phase = 'over'
    s.result = r.finishedAt !== null ? 'lose' : 'win'
  }
}

function pop(s: Sim, text: string, x: number, y: number, quiet = false) {
  s.pops = [...s.pops.slice(-2), { id: s.nextPop++, text, x, y, t0: s.t, quiet }]
}

function bodyY(s: Sim) {
  return s.y - (s.g === 1 ? 1 : -1) * RUNNER.h * 0.46
}

function coaching(s: Sim, mode: ControlMode) {
  const tap = mode === 'mobile'
  if (s.phase === 'over') {
    if (s.result === 'spiked') return tap ? 'Tap the track before the spikes.' : 'Press Space before the spikes.'
    if (s.result === 'lose') return 'Dash crossed first. Uppercut or Sprint to get ahead.'
    return 'First across the line.'
  }
  if (!s.flipped) return tap ? 'Tap the track to flip.' : 'Press Space to flip.'
  if (s.orb === 'out') return s.reduced ? (tap ? 'Tap the track to flip.' : 'Press Space to flip.') : 'Stay up top and grab the skill orb.'
  if (s.orb === 'held') return tap ? 'Skill is lit. Tap Skill to Uppercut Dash.' : 'Skill is lit. Press E to Uppercut Dash.'
  if (!s.sprinted && s.meter >= 1) return tap ? 'Tap Sprint to burst for the line.' : 'Press Shift to burst for the line.'
  return tap ? 'Tap again any time to reverse gravity.' : 'Press Space any time to reverse gravity.'
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(Math.max(v, lo), Math.max(lo, hi))
}

function ease(k: number) {
  return 1 - Math.pow(1 - k, 3)
}
