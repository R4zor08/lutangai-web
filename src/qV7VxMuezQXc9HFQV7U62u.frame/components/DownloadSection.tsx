import React from 'react'

import type { Release, Releases } from '../../shared/lutangai/releases'
import { AndroidIcon, WindowsIcon } from './DownloadButtons'

/** The finish line: a narrow checkered strip, then Android and Windows as two separate options. */
export function DownloadSection({ releases }: { releases: Releases }) {
  return (
    <footer id="download" aria-labelledby="download-title" className="scroll-mt-14 bg-[#0a0a0a] text-text outline-none">
      <Checker />
      <div className="mx-auto w-full max-w-[1280px] px-4 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end lg:gap-12">
          <div>
            <h2 id="download-title" className="font-display text-[clamp(2.5rem,10vw,4.5rem)] leading-[0.9] font-black uppercase italic">
              Get <span className="text-accent">LUTANGAI</span>
            </h2>
            <p className="mt-3 text-muted">Free to download. Pick your platform.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <PlatformOption release={releases.android} />
            <PlatformOption release={releases.windows} />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1280px] border-t border-white/10 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-xs text-muted sm:px-8 lg:px-12">© 2026 LUTANGAI</div>
    </footer>
  )
}

function PlatformOption({ release }: { release: Release }) {
  const Icon = release.platform === 'android' ? AndroidIcon : WindowsIcon
  const store = release.kind === 'store'
  const fileName = release.url?.split('/').pop() || undefined
  const kindLabel = store ? 'Google Play' : release.platform === 'android' ? 'APK download' : 'Windows exe'
  const meta = release.url ? [kindLabel, release.version && `v${release.version}`, release.size].filter(Boolean).join(' · ') : null

  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-[3px] border border-white/12 bg-[#141414] p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <Icon className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${release.url ? 'text-text' : 'text-muted'}`} />
        <div className="min-w-0">
          <p className="font-display text-xl leading-none font-bold uppercase sm:text-2xl">{release.label}</p>
          <p className="mt-1 truncate text-xs text-muted">{meta ?? 'Not released yet'}</p>
        </div>
      </div>
      {release.url ? (
        <a
          href={release.url}
          download={store ? undefined : fileName}
          target={store ? '_blank' : undefined}
          rel={store ? 'noopener noreferrer' : undefined}
          className="font-display flex h-12 items-center justify-center rounded-[3px] bg-accent px-3 text-base font-bold tracking-wide whitespace-nowrap text-ink uppercase outline-none transition-[background-color,transform] duration-150 ease-out hover:bg-[#ffd655] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent active:scale-[0.98] sm:px-4 sm:text-lg"
        >
          Download for {release.label}
        </a>
      ) : (
        <p role="status" className="font-display flex h-12 items-center justify-center rounded-[3px] border border-dashed border-[#5a6575] px-4 text-lg font-bold tracking-wide whitespace-nowrap text-[#c9d3df] uppercase">
          Coming soon
        </p>
      )}
    </div>
  )
}

function Checker() {
  return (
    <svg className="block h-3 w-full" aria-hidden>
      <defs>
        <pattern id="lt-checker" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#0a0a0a" />
          <rect width="6" height="6" fill="#FFC928" />
          <rect x="6" y="6" width="6" height="6" fill="#FFC928" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#lt-checker)" />
    </svg>
  )
}
