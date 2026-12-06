import React, { useCallback, useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ChevronDown, Keyboard, Smartphone } from 'lucide-react'

import { PracticeRun, type ControlMode, type Move } from './PracticeRun'

/**
 * Gameplay as a place to try the three controls: a short practice run on First Run, a Mobile / Keyboard switch,
 * and the three moves listed beside it, each ticking off once the visitor has used it. The six game modes wait
 * behind one disclosure under the preview.
 */
export function GameplaySection() {
  const [mode, setMode] = useState<ControlMode>(defaultMode)
  const [used, setUsed] = useState<Move[]>([])
  const [modesOpen, setModesOpen] = useState(false)
  const reduced = !!useReducedMotion()
  const panelId = useId()

  const onUse = useCallback((m: Move) => setUsed((u) => (u.includes(m) ? u : [...u, m])), [])

  return (
    <section id="gameplay" aria-labelledby="gameplay-title" className="scroll-mt-14 py-12 outline-none sm:py-14 lg:py-20">
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        {/* heading and the input switch */}
        <div className="min-w-0">
          <h2 id="gameplay-title" className="font-display text-[clamp(2rem,7vw,3.5rem)] leading-[0.95] font-bold">
            Try the controls
          </h2>
          <p className="mt-3 max-w-[38ch] text-sm text-muted sm:text-base">Three moves win every race. Run one short stretch of First Run to feel them.</p>

          <div role="radiogroup" aria-label="Show controls for" className="mt-5 flex w-full max-w-sm rounded-[3px] border border-line bg-ink p-1 sm:mt-6 sm:inline-flex sm:w-auto sm:max-w-none">
            {MODES_OF_INPUT.map((m) => {
              const on = mode === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMode(m.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                      e.preventDefault()
                      setMode(mode === 'mobile' ? 'keyboard' : 'mobile')
                    }
                  }}
                  tabIndex={on ? 0 : -1}
                  className={`font-display flex h-10 flex-1 items-center justify-center gap-2 rounded-[2px] px-3 text-sm font-bold tracking-wide whitespace-nowrap uppercase outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none sm:px-4 sm:text-base ${
                    on ? 'bg-accent text-ink' : 'text-muted hover:text-text'
                  }`}
                >
                  <m.Icon className="h-4 w-4" aria-hidden />
                  {m.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* the practice run */}
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <PracticeRun mode={mode} onUse={onUse} />
        </div>

        {/* the three moves, ticking off as they're used */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
          <ol className="divide-y divide-line border-y border-line">
            {MOVES.map((m) => {
              const done = used.includes(m.id)
              return (
                <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 py-3.5 sm:gap-x-4 sm:py-4">
                  <span className={`font-display flex items-center gap-2 text-2xl leading-none font-black uppercase italic transition-colors duration-200 ease-out sm:text-3xl ${done ? 'text-accent' : 'text-text'}`}>
                    {m.name}
                    {done && <Check className="h-5 w-5 not-italic" strokeWidth={3} aria-label="tried" />}
                  </span>
                  <kbd className="font-display inline-flex h-8 min-w-8 items-center justify-center rounded-[3px] border border-b-[3px] border-[#5a6575] bg-surface px-2 text-sm font-bold tracking-wide whitespace-nowrap text-text uppercase sm:px-2.5 sm:text-base">
                    {mode === 'mobile' ? m.touchLabel : m.key}
                  </kbd>
                  <span className="col-span-2 text-sm leading-snug text-[#c9d3df]">{mode === 'mobile' ? m.touch : m.keyLine}</span>
                </li>
              )
            })}
          </ol>
          <p className="mt-4 text-sm text-muted">Character trails are cosmetic. Every runner shares the same physics.</p>
        </div>

        {/* game modes, one interaction away, under the preview */}
        <div className="min-w-0 lg:col-start-2 lg:row-start-3">
          <div>
            <button
              type="button"
              aria-expanded={modesOpen}
              aria-controls={panelId}
              onClick={() => setModesOpen((o) => !o)}
              className="font-display flex h-12 w-full items-center justify-between gap-3 border-y border-line px-1 text-xl font-bold tracking-wide uppercase outline-none transition-colors duration-150 ease-out hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>
                Game modes <span className="text-muted">· {GAME_MODES.length}</span>
              </span>
              <ChevronDown
                aria-hidden
                className={`h-5 w-5 text-accent transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${modesOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <AnimatePresence initial={false}>
              {modesOpen && (
                <motion.div
                  id={panelId}
                  key="modes"
                  initial={reduced ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reduced ? { height: 0, opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden"
                >
                  <ul className="grid gap-x-8 px-1 sm:grid-cols-2">
                    {GAME_MODES.map((gm) => (
                      <li key={gm.name} className="flex flex-col gap-0.5 border-b border-line py-3.5">
                        <span className="font-display text-2xl leading-tight font-bold uppercase">{gm.name}</span>
                        <span className="text-sm text-muted">{gm.line}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

function defaultMode(): ControlMode {
  if (typeof window === 'undefined' || !window.matchMedia) return 'keyboard'
  return window.matchMedia('(pointer: coarse)').matches ? 'mobile' : 'keyboard'
}

const MODES_OF_INPUT = [
  { id: 'mobile' as const, label: 'Mobile', Icon: Smartphone },
  { id: 'keyboard' as const, label: 'Keyboard', Icon: Keyboard },
]

const MOVES: { id: Move; name: string; touchLabel: string; touch: string; key: string; keyLine: string }[] = [
  {
    id: 'flip',
    name: 'Flip',
    touchLabel: 'Tap track',
    touch: 'Tap the playfield to switch between floor and ceiling. Tap again to reverse gravity.',
    key: 'Space',
    keyLine: 'Switch between floor and ceiling. Press again to reverse gravity.',
  },
  {
    id: 'sprint',
    name: 'Sprint',
    touchLabel: 'Sprint',
    touch: 'Tap Sprint when its meter is full. Ember bursts ahead and the meter drops.',
    key: 'Shift',
    keyLine: 'When the meter is full, Ember bursts ahead and the meter drops.',
  },
  {
    id: 'skill',
    name: 'Skill',
    touchLabel: 'Skill',
    touch: 'Collect a skill orb to light Skill, then tap it. This run carries Uppercut.',
    key: 'E',
    keyLine: 'Collect a skill orb, then use it. This run carries Uppercut.',
  },
]

const GAME_MODES = [
  { name: 'Tutorial', line: 'Learn the flip, sprint and skill on a guided course.' },
  { name: 'Practice', line: 'Run any track with no rivals and no clock.' },
  { name: 'Solo Race', line: 'One track against rival runners.' },
  { name: 'Points Cup', line: 'A series of races; every finish earns points.' },
  { name: 'Multiplayer', line: 'Race your friends on the same track.' },
  { name: 'Endless', line: 'One course that never ends. Go as far as you can.' },
]
