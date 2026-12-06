import React from 'react'

import { AboutSection } from './AboutSection'
import { GameplaySection } from './GameplaySection'

/** About shows the flip as one still frame; Gameplay lets visitors try it. */
export function AboutGameplay() {
  return (
    <div className="bg-bg2">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 lg:px-12">
        <AboutSection />
        <GameplaySection />
      </div>
    </div>
  )
}
