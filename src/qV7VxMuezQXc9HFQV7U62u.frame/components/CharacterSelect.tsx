import React, { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import { getRunner, RUNNERS } from '../../shared/lutangai/runners'
import { rovingKeyDown } from './roving'

/**
 * A character-select screen on warm cream. The chosen runner stands on a diagonal band of their colour;
 * flowing hair and headband tails cross the band's edge, the full figure stays in frame. Name and trail sit
 * beside them; all eight runners wait below. One choice swaps art, name, accent and trail together.
 */
export function CharacterSelect({ initial = 'ember' }: { initial?: string }) {
  const [selected, setSelected] = useState(getRunner(initial).id)
  const runner = getRunner(selected)
  const reduced = !!useReducedMotion()
  const enter = reduced ? { duration: 0 } : { duration: 0.2, ease: [0.23, 1, 0.32, 1] as const }

  useEffect(() => setSelected(getRunner(initial).id), [initial])

  // warm the full-size art so switching runners is instant
  useEffect(() => {
    RUNNERS.forEach((r) => {
      const img = new Image()
      img.src = r.art
    })
  }, [])

  return (
    <section id="characters" aria-labelledby="runners-title" className="scroll-mt-14 bg-paper text-black outline-none">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="runners-title" className="font-display text-2xl font-bold tracking-wide uppercase sm:text-3xl">
            Choose your runner
          </h2>
          <p className="text-sm text-[#5d564a] sm:text-base">Same physics for all eight. Only the trail is theirs.</p>
        </div>

        <div className="mt-6 grid items-center gap-2 sm:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] sm:gap-8 lg:mt-8 lg:gap-12">
          {/* the portrait on its diagonal band */}
          <div className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[580px]">
            <div
              aria-hidden
              className="absolute inset-0 transition-[background-color] duration-200 ease-out"
              style={{ backgroundColor: runner.color, clipPath: 'polygon(40% 2%, 94% 2%, 74% 98%, 20% 98%)' }}
            />
            {/* a hard ink edge on the band's trailing side */}
            <div aria-hidden className="absolute inset-0 bg-black" style={{ clipPath: 'polygon(94% 2%, 96.5% 2%, 76.5% 98%, 74% 98%)' }} />
            <motion.img
              key={runner.id}
              src={runner.art}
              alt={`${runner.name}, the ${runner.trailName.toLowerCase()} runner`}
              draggable={false}
              className="absolute inset-[3%] h-[94%] w-[94%] object-contain select-none [image-rendering:auto]"
              initial={reduced ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={enter}
            />
          </div>

          {/* name and trail */}
          <div className="min-w-0 text-center sm:text-left" aria-live="polite">
            <motion.p
              key={runner.id}
              className="font-display text-[96px] leading-[0.8] font-black tracking-[-0.01em] uppercase italic sm:text-[112px] lg:text-[168px] xl:text-[184px]"
              style={{ textShadow: `5px 5px 0 ${runner.color}` }}
              initial={reduced ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={enter}
            >
              {runner.name}
            </motion.p>
            <span
              className="font-display mt-5 inline-flex h-11 items-center gap-2.5 rounded-[2px] border-2 border-black px-4 text-xl font-bold tracking-wide whitespace-nowrap text-black uppercase transition-[background-color] duration-200 ease-out sm:text-2xl lg:mt-8"
              style={{ backgroundColor: runner.color }}
            >
              <span className="flex h-3 items-end gap-[3px]" aria-hidden>
                <span className="h-1.5 w-1.5 bg-black/40" />
                <span className="h-2 w-2 bg-black/70" />
                <span className="h-3 w-3 bg-black" />
              </span>
              {runner.trailName}
            </span>
          </div>
        </div>

        {/* the eight runners: two rows of four on phones, one row on desktop */}
        <div role="radiogroup" aria-label="Runners" className="mt-10 grid grid-cols-4 gap-2 sm:gap-3 lg:mt-12 lg:grid-cols-8">
          {RUNNERS.map((r, i) => {
            const active = r.id === selected
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setSelected(r.id)}
                onKeyDown={(e) => rovingKeyDown(e, i, RUNNERS.length, (n) => setSelected(RUNNERS[n].id))}
                className="group flex min-w-0 flex-col items-stretch gap-1.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <span
                  className={`relative block aspect-square overflow-hidden border-[3px] transition-[background-color,border-color] duration-150 ease-out ${
                    active ? 'border-black' : 'border-transparent bg-paper-2 group-hover:border-black/30'
                  }`}
                  style={active ? { backgroundColor: r.color } : undefined}
                >
                  <img src={r.thumb} alt="" draggable={false} className="absolute inset-[6%] h-[88%] w-[88%] object-contain [image-rendering:auto]" />
                </span>
                <span className={`font-display truncate text-center text-base font-bold tracking-wide uppercase sm:text-lg ${active ? 'text-black' : 'text-[#5d564a]'}`}>
                  {r.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
