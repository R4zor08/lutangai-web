import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { getTrack, TRACKS } from '../../shared/lutangai/maps'
import { rovingKeyDown } from './roving'

/**
 * Choosing the next race: one big landscape preview of the track, its difficulty and one tip beside it,
 * and the six tracks in a row underneath. Nothing is laid over the artwork, so no hazard is ever hidden.
 */
export function MapSelect({ initial = 'the-crossing' }: { initial?: string }) {
  const [selected, setSelected] = useState(getTrack(initial).id)
  const track = getTrack(selected)
  const reduced = !!useReducedMotion()

  useEffect(() => setSelected(getTrack(initial).id), [initial])

  useEffect(() => {
    TRACKS.forEach((t) => {
      const img = new Image()
      img.src = t.image
    })
  }, [])

  return (
    <section id="maps" aria-labelledby="maps-title" className="scroll-mt-14 bg-night outline-none">
      <div className="mx-auto w-full max-w-[1280px] px-4 py-12 sm:px-8 sm:py-14 lg:px-12 lg:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="maps-title" className="font-display text-2xl font-bold tracking-wide uppercase sm:text-3xl">
            Choose the next race
          </h2>
          <p className="text-sm text-muted sm:text-base">Six tracks, from a sunny warm-up to a course with no end.</p>
        </div>

        <div className="mt-6 grid gap-x-10 gap-y-5 lg:mt-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          {/* the preview */}
          <div className="relative aspect-[1672/941] w-full overflow-hidden rounded-[3px] bg-bg2 ring-1 ring-white/10">
            <AnimatePresence initial={false}>
              <motion.img
                key={track.id}
                src={track.image}
                alt={`${track.name}: ${track.scene.toLowerCase()}`}
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover select-none"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.22, ease: 'easeOut' }}
              />
            </AnimatePresence>
          </div>

          {/* the six tracks: right under the preview on phones, full width below it on desktop */}
          <div role="radiogroup" aria-label="Tracks" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:order-3 lg:col-span-2 lg:grid-cols-6 lg:gap-3">
            {TRACKS.map((t, i) => {
              const active = t.id === selected
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setSelected(t.id)}
                  onKeyDown={(e) => rovingKeyDown(e, i, TRACKS.length, (n) => setSelected(TRACKS[n].id))}
                  className={`group flex min-w-0 flex-col gap-1.5 border-t-[3px] pt-2 pb-1 text-left outline-none transition-[border-color,color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:gap-2 ${
                    active ? 'border-accent text-text' : 'border-line text-muted hover:border-[#5a6575] hover:text-text'
                  }`}
                >
                  <span className={`hidden aspect-[16/9] w-full overflow-hidden rounded-[2px] transition-opacity duration-150 ease-out lg:block ${active ? 'opacity-100' : 'opacity-55 group-hover:opacity-90'}`}>
                    <img src={t.image} alt="" draggable={false} className="h-full w-full object-cover" />
                  </span>
                  <span className="font-display truncate text-base font-bold tracking-wide whitespace-nowrap uppercase sm:text-lg">{t.name}</span>
                </button>
              )
            })}
          </div>

          {/* the track's card */}
          <div className="flex min-w-0 flex-col lg:order-2 lg:pt-1" aria-live="polite">
            <motion.div key={track.id} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.2, ease: [0.23, 1, 0.32, 1] }}>
              <p className="font-display text-[clamp(2.25rem,8vw,3.75rem)] leading-[0.9] font-black uppercase italic">{track.name}</p>
              <p className="mt-2 text-sm text-muted sm:text-base">{track.scene}</p>

              <div className="mt-5 flex items-center gap-3 sm:mt-6">
                <span className="flex gap-1" aria-hidden>
                  {[1, 2, 3, 4].map((n) => (
                    <span key={n} className={`h-4 w-2.5 -skew-x-[20deg] ${n <= track.level ? 'bg-accent' : 'bg-line'}`} />
                  ))}
                </span>
                <span className="font-display text-base font-bold tracking-wide uppercase sm:text-lg">
                  <span className="sr-only">Difficulty: </span>
                  {track.difficulty}
                </span>
              </div>

              <div className="mt-5 border-l-[3px] border-accent pl-4 sm:mt-6">
                <p className="font-display text-sm font-bold tracking-wide text-accent uppercase">Racing tip</p>
                <p className="mt-1 text-base leading-snug text-text sm:text-lg">{track.tip}</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
