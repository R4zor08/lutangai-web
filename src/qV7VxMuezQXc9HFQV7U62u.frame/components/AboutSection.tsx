import React from 'react'

import { FIRST_RUN, getTrack, MAP_SIZE, TRACKS } from '../../shared/lutangai/maps'
import { getRunner, RUNNERS } from '../../shared/lutangai/runners'
import { Trail } from '../../shared/lutangai/Trail'

/**
 * About, as the moment gravity flips: on First Run, Ember takes off just before the floor spikes and a gold
 * trail curves over them to a faint landing pose on the ceiling. Everything is drawn in the artwork's own
 * pixels, so the poses stay locked to the spikes at every size.
 */
export function AboutSection() {
  const track = getTrack('first-run')
  const ember = getRunner('ember')

  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-14 border-b border-line py-12 outline-none sm:py-14 lg:py-24">
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
        <h2
          id="about-title"
          className="font-display max-w-[14ch] text-[clamp(2.25rem,8vw,4.75rem)] leading-[0.95] font-bold text-balance lg:self-end"
        >
          The <span className="text-accent">ceiling</span> is your{' '}
          <span className="whitespace-nowrap">second track.</span>
        </h2>

        {/* the flip, drawn as one still frame */}
        <figure className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-ink ring-1 ring-white/10 sm:aspect-[900/560]">
            <svg
              viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label="On First Run, Ember takes off from the floor just before a row of spikes and lands upside down on the ceiling past them."
            >
              <image href={track.image} x={0} y={0} width={MAP_SIZE.w} height={MAP_SIZE.h} preserveAspectRatio="none" />

              {/* the curve over the spikes */}
              <Trail
                colors={GOLD}
                from={{ x: TAKEOFF_X + 16, y: FIRST_RUN.floor - 14 }}
                ctrl={{ x: 950, y: 290 }}
                to={{ x: LANDING_X - 10, y: FIRST_RUN.ceiling + 18 }}
                width={54}
                emberScale={2.4}
              />

              {/* landing: faint and upside down on the ceiling, past the spikes */}
              <g transform={`translate(${LANDING_X} ${FIRST_RUN.ceiling}) scale(1 -1)`} opacity={0.42}>
                <image href={ember.art} x={-RUNNER.w / 2} y={-RUNNER.feet} width={RUNNER.w} height={RUNNER.h} />
              </g>

              {/* takeoff: on the floor, just before the spikes, leaning into the jump */}
              <g transform={`translate(${TAKEOFF_X} ${FIRST_RUN.floor}) rotate(-10)`}>
                <image href={ember.art} x={-RUNNER.w / 2} y={-RUNNER.feet} width={RUNNER.w} height={RUNNER.h} />
              </g>
            </svg>

            {/* upright surface labels, at the clear right-hand end of each surface */}
            <span
              className="font-display absolute right-2.5 rounded-[2px] bg-ink/85 px-1.5 py-px text-xs font-bold tracking-wide text-accent uppercase sm:right-3 sm:text-sm"
              style={{ top: `calc(${pct(FIRST_RUN.ceiling)}% + 6px)` }}
            >
              Ceiling
            </span>
            <span
              className="font-display absolute right-2.5 -translate-y-full rounded-[2px] bg-ink/85 px-1.5 py-px text-xs font-bold tracking-wide text-white uppercase sm:right-3 sm:text-sm"
              style={{ top: `calc(${pct(FIRST_RUN.floor)}% - 6px)` }}
            >
              Floor
            </span>
          </div>
          <figcaption className="sr-only">{track.name}</figcaption>
        </figure>

        <div className="max-w-[44ch] lg:self-start">
          <p className="text-base leading-relaxed text-[#c9d3df] sm:text-lg">
            LUTANGAI is a 2D arcade racer. When spikes block the floor, flip to the ceiling and keep racing.
          </p>
          <p className="font-display mt-4 text-lg font-bold tracking-wide text-muted uppercase sm:mt-5 sm:text-xl">
            <span className="text-text">{RUNNERS.length}</span> runners <span aria-hidden>·</span>{' '}
            <span className="text-text">{TRACKS.length}</span> maps
          </p>
        </div>
      </div>
    </section>
  )
}

/** The part of First Run the figure shows, in the artwork's pixels: the spikes in the middle, both surfaces in view. */
const VIEW = { x: 565, y: 130, w: 900, h: 560 }
/** Ember's HD art is 1043×1143; drawn 190 tall, her soles sit 96% of the way down. */
const RUNNER = { w: (190 * 1043) / 1143, h: 190, feet: 190 * 0.96 }
/** Takeoff on the clear floor just before the spikes; landing on the ceiling just past them. */
const TAKEOFF_X = FIRST_RUN.spikes.from - 70
const LANDING_X = FIRST_RUN.spikes.to + 110
const GOLD = ['#ffc928', '#ffdc6b', '#fff3c4']

/** A height on the artwork, as a percentage of the figure's height (exact, since the crop only trims the sides). */
function pct(y: number) {
  return ((y - VIEW.y) / VIEW.h) * 100
}
