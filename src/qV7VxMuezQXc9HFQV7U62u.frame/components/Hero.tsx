import React from 'react'

import type { Releases } from '../../shared/lutangai/releases'
import { DownloadButtons } from './DownloadButtons'
import { FlipStage } from './FlipStage'

/**
 * The poster. Final Stretch fills the hero edge to edge, darkened only on the left where the headline sits;
 * Ember hangs mid-flip on the right. On phones the headline stacks above the scene so neither covers the other.
 */
export function Hero({ releases }: { releases: Releases }) {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate flex scroll-mt-14 flex-col bg-night outline-none lg:block lg:h-[820px]">
      <FlipStage className="relative order-2 h-[440px] sm:h-[520px] lg:absolute lg:inset-0 lg:h-auto" />

      <div className="relative z-20 order-1 px-5 pt-10 pb-8 sm:px-8 sm:pt-14 lg:absolute lg:top-0 lg:left-0 lg:w-[54%] lg:max-w-[720px] lg:pt-24 lg:pb-0 lg:pl-12 xl:pl-16">
        <h1 id="hero-title" className="font-display text-[48px] leading-[0.86] font-black tracking-[-0.01em] uppercase italic min-[400px]:text-[56px] sm:text-[84px] lg:text-[88px] xl:text-[112px]">
          <span className="block whitespace-nowrap">Flip. Run.</span>
          <span className="block whitespace-nowrap">
            Survive. <span className="text-accent">Win.</span>
          </span>
        </h1>
        <p className="mt-4 max-w-[30ch] text-base leading-snug text-[#c9d3df] sm:text-lg lg:mt-6 lg:text-xl">
          Flip gravity, run the ceiling, clear the spikes, reach the gate first.
        </p>
        <div className="mt-6 lg:mt-9">
          <DownloadButtons releases={releases} />
        </div>
      </div>
    </section>
  )
}
