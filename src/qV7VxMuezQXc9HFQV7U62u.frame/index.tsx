import React from 'react'

import { RELEASES, type Releases } from '../shared/lutangai/releases'
import { NavBar } from './components/NavBar'
import { Hero } from './components/Hero'
import { AboutGameplay } from './components/AboutGameplay'
import { CharacterSelect } from './components/CharacterSelect'
import { MapSelect } from './components/MapSelect'
import { DownloadSection } from './components/DownloadSection'

type Props = Partial<typeof args>

export default function Home(props: Props) {
  const { releases: preview, runner, map } = { ...args, ...props }
  const releases = previewReleases(preview)

  return (
    <div className="min-h-full overflow-x-clip bg-night text-text">
      <NavBar />
      <main>
        <Hero releases={releases} />
        <AboutGameplay />
        <CharacterSelect initial={runner} />
        <MapSelect initial={map} />
      </main>
      <DownloadSection releases={releases} />
    </div>
  )
}

/** Lets the controls preview a release that is not out yet, without touching release-links.js. */
function previewReleases(preview: string): Releases {
  const androidOff = preview === 'android-soon' || preview === 'all-soon'
  const windowsOff = preview === 'windows-soon' || preview === 'all-soon'
  return {
    android: androidOff ? { ...RELEASES.android, url: null } : RELEASES.android,
    windows: windowsOff ? { ...RELEASES.windows, url: null } : RELEASES.windows,
  }
}

export const args = {
  releases: 'live',
  runner: 'ember',
  map: 'the-crossing',
}

export const argTypes = {
  releases: { control: 'select', options: ['live', 'android-soon', 'windows-soon', 'all-soon'] },
  runner: { control: 'select', options: ['ember', 'dash', 'leaf', 'spark', 'mist', 'rush', 'pixie', 'wave'] },
  map: { control: 'select', options: ['first-run', 'the-crossing', 'split-passage', 'broken-grounds', 'final-stretch', 'endless-run'] },
}
