/**
 * LUTANGAI's eight runners, from the game's own data and sprite atlases.
 * Each atlas is a 1152×128 strip of nine 128×128 frames:
 *   0 stance · 1–6 run cycle · 7 gravity switch · 8 inverted tumble
 */
import emberAtlas from './characters/ember/atlas.webp'
import dashAtlas from './characters/dash/atlas.webp'
import leafAtlas from './characters/leaf/atlas.webp'
import sparkAtlas from './characters/spark/atlas.webp'
import mistAtlas from './characters/mist/atlas.webp'
import rushAtlas from './characters/rush/atlas.webp'
import pixieAtlas from './characters/pixie/atlas.webp'
import waveAtlas from './characters/wave/atlas.webp'

import emberPortrait from './characters/ember/portrait.webp'
import dashPortrait from './characters/dash/portrait.webp'
import leafPortrait from './characters/leaf/portrait.webp'
import sparkPortrait from './characters/spark/portrait.webp'
import mistPortrait from './characters/mist/portrait.webp'
import rushPortrait from './characters/rush/portrait.webp'
import pixiePortrait from './characters/pixie/portrait.webp'
import wavePortrait from './characters/wave/portrait.webp'

// HD illustrations: full-size for the featured portrait, -thumb for the selector
import emberArt from './assets/characters/ember.webp'
import dashArt from './assets/characters/dash.webp'
import leafArt from './assets/characters/leaf.webp'
import sparkArt from './assets/characters/spark.webp'
import mistArt from './assets/characters/mist.webp'
import rushArt from './assets/characters/rush.webp'
import pixieArt from './assets/characters/pixie.webp'
import waveArt from './assets/characters/wave.webp'
import emberThumb from './assets/characters/ember-thumb.webp'
import dashThumb from './assets/characters/dash-thumb.webp'
import leafThumb from './assets/characters/leaf-thumb.webp'
import sparkThumb from './assets/characters/spark-thumb.webp'
import mistThumb from './assets/characters/mist-thumb.webp'
import rushThumb from './assets/characters/rush-thumb.webp'
import pixieThumb from './assets/characters/pixie-thumb.webp'
import waveThumb from './assets/characters/wave-thumb.webp'

export type TrailKind = 'fire' | 'wind' | 'leaf' | 'spark' | 'mist' | 'momentum' | 'heart' | 'water'

export type Runner = {
  id: string
  name: string
  color: string
  trail: TrailKind
  trailName: string
  /** cosmetic only: every runner shares the same movement physics */
  trailColors: string[]
  atlas: string
  portrait: string
  /** HD illustration, transparent background, ~1043×1143 */
  art: string
  thumb: string
}

export const RUNNERS: Runner[] = [
  { id: 'ember', name: 'Ember', color: '#E8433F', trail: 'fire', trailName: 'Fire trail', trailColors: ['#FF5A2E', '#FFB13B', '#FFE07A'], atlas: emberAtlas, portrait: emberPortrait, art: emberArt, thumb: emberThumb },
  { id: 'dash', name: 'Dash', color: '#2F7BF0', trail: 'wind', trailName: 'Wind trail', trailColors: ['#8EC5FF', '#FFFFFF', '#3F8CFF'], atlas: dashAtlas, portrait: dashPortrait, art: dashArt, thumb: dashThumb },
  { id: 'leaf', name: 'Leaf', color: '#4DBA3A', trail: 'leaf', trailName: 'Leaf trail', trailColors: ['#6FD14F', '#3E9E2E', '#C9F27A'], atlas: leafAtlas, portrait: leafPortrait, art: leafArt, thumb: leafThumb },
  { id: 'spark', name: 'Spark', color: '#F5B91C', trail: 'spark', trailName: 'Spark trail', trailColors: ['#FFE14D', '#FFF6B0', '#F5B91C'], atlas: sparkAtlas, portrait: sparkPortrait, art: sparkArt, thumb: sparkThumb },
  { id: 'mist', name: 'Mist', color: '#9A62EA', trail: 'mist', trailName: 'Mist trail', trailColors: ['#C9A8FF', '#E6D8FF', '#9A62EA'], atlas: mistAtlas, portrait: mistPortrait, art: mistArt, thumb: mistThumb },
  { id: 'rush', name: 'Rush', color: '#F57A1F', trail: 'momentum', trailName: 'Momentum trail', trailColors: ['#FF9A3C', '#FFD08A', '#F57A1F'], atlas: rushAtlas, portrait: rushPortrait, art: rushArt, thumb: rushThumb },
  { id: 'pixie', name: 'Pixie', color: '#F45AAE', trail: 'heart', trailName: 'Heart trail', trailColors: ['#FF7CC4', '#FFC2E3', '#FFFFFF'], atlas: pixieAtlas, portrait: pixiePortrait, art: pixieArt, thumb: pixieThumb },
  { id: 'wave', name: 'Wave', color: '#22BFD0', trail: 'water', trailName: 'Water trail', trailColors: ['#5FE0EE', '#C8F7FF', '#22BFD0'], atlas: waveAtlas, portrait: wavePortrait, art: waveArt, thumb: waveThumb },
]

export function getRunner(id: string): Runner {
  return RUNNERS.find((r) => r.id === id) ?? RUNNERS[0]
}

/** Atlas layout, as the game uses it. */
export const FRAME = 128
export const PIVOT = { x: 70, y: 125 }

/** The game's shared movement physics: identical for every runner. */
export const PHYSICS = {
  gravity: 1500,
  maxVy: 460,
  switchKick: 80,
  speed: 150,
  dt: 1 / 60,
}

/** The track backdrop from the game's Final Stretch map. */
export const TRACK_BACKDROP = 'https://cdn.magicpatterns.com/patterns/generated-images/2513a3c1-bc7b-4021-8e2e-b9082ad4801c.jpg'
