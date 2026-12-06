/**
 * LUTANGAI's six tracks, with their HD artwork from assets/maps.
 * Every map image is 1672×941; `surfaces` gives the floor and ceiling as fractions of its height.
 */
import firstRun from './assets/maps/first-run.webp'
import theCrossing from './assets/maps/the-crossing.webp'
import splitPassage from './assets/maps/split-passage.webp'
import brokenGrounds from './assets/maps/broken-grounds.webp'
import finalStretch from './assets/maps/final-stretch.webp'
import endlessRun from './assets/maps/endless-run.webp'

export type Track = {
  id: string
  name: string
  /** 1 easiest – 4 hardest */
  level: 1 | 2 | 3 | 4
  difficulty: string
  scene: string
  tip: string
  image: string
}

export const MAP_SIZE = { w: 1672, h: 941 }

/** Final Stretch's running surfaces, measured on the artwork: the ceiling girder's underside and the floor's top. */
export const FINAL_STRETCH_SURFACES = { ceiling: 215 / 941, floor: 607 / 941 }

/**
 * First Run's layout, in the artwork's own pixels: the ceiling's underside, the floor's top, the row of three
 * floor spikes, and the pit before them. Measured on first-run.webp.
 */
export const FIRST_RUN = {
  ceiling: 200,
  floor: 615,
  spikes: { from: 912, to: 1080, tip: 575 },
  pit: { from: 632, to: 780 },
}

export const TRACKS: Track[] = [
  {
    id: 'first-run',
    name: 'First Run',
    level: 1,
    difficulty: 'Easy',
    scene: 'Sunlit concrete overpass',
    tip: 'The ceiling here is clear. Flip up early and ride it over the three floor spikes.',
    image: firstRun,
  },
  {
    id: 'the-crossing',
    name: 'The Crossing',
    level: 2,
    difficulty: 'Medium',
    scene: 'Rusted bridge over the gorge',
    tip: 'Flip to the ceiling before the bridge breaks away.',
    image: theCrossing,
  },
  {
    id: 'split-passage',
    name: 'Split Passage',
    level: 2,
    difficulty: 'Medium',
    scene: 'Hall of stepped walkways',
    tip: 'Stay on the upper track. The floating slab in the middle is spiked on top.',
    image: splitPassage,
  },
  {
    id: 'broken-grounds',
    name: 'Broken Grounds',
    level: 3,
    difficulty: 'Hard',
    scene: 'Crumbling aqueduct ruins',
    tip: 'The ceiling caves in near the end. Drop back to the floor before the gap.',
    image: brokenGrounds,
  },
  {
    id: 'final-stretch',
    name: 'Final Stretch',
    level: 4,
    difficulty: 'Very hard',
    scene: 'Midnight steel course to the checkered gate',
    tip: 'Spikes guard the floor and ceiling at the same spot. Flip as you reach them and pass through the middle.',
    image: finalStretch,
  },
  {
    id: 'endless-run',
    name: 'Endless Run',
    level: 4,
    difficulty: 'Keeps rising',
    scene: 'Violet overpass that never ends',
    tip: 'There is no finish line. Save Sprint for the stretches where ceiling spikes stack up.',
    image: endlessRun,
  },
]

export function getTrack(id: string): Track {
  return TRACKS.find((t) => t.id === id) ?? TRACKS[0]
}
