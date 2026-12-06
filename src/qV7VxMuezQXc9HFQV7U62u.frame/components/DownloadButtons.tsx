import React from 'react'

import type { Release, Releases } from '../../shared/lutangai/releases'

/**
 * Both platforms, always together: side by side from `sm`, stacked full-width on phones.
 * Every button reads its link from the shared release config; a missing link shows "Coming soon".
 */
export function DownloadButtons({ releases }: { releases: Releases }) {
  return (
    <div className="flex w-full flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-start lg:flex-col xl:flex-row">
      <PlatformButton release={releases.android} tone="gold" />
      <PlatformButton release={releases.windows} tone="dark" />
    </div>
  )
}

function PlatformButton({ release, tone }: { release: Release; tone: 'gold' | 'dark' }) {
  const Icon = release.platform === 'android' ? AndroidIcon : WindowsIcon
  // only what the release data actually says: no version is shown unless one is configured
  const meta = [release.version && `v${release.version}`, release.size].filter(Boolean).join(' · ')
  const shape = 'font-display flex h-12 w-full items-center justify-center gap-2.5 rounded-[3px] px-4 text-[16px] font-bold tracking-wide whitespace-nowrap uppercase sm:h-14 sm:gap-3 sm:px-5 sm:text-[18px] min-[480px]:w-auto min-[480px]:min-w-[200px] xl:min-w-[230px] xl:text-[19px]'

  if (!release.url) {
    return (
      <div className="flex flex-col gap-1.5">
        <div role="status" className={`${shape} border border-dashed border-[#5a6575] text-[#c9d3df]`}>
          <Icon className="h-5 w-5 shrink-0 opacity-70" />
          {release.label} · Coming soon
        </div>
      </div>
    )
  }

  const store = release.kind === 'store'
  const fileName = release.url.split('/').pop() || undefined
  return (
    <div className="flex flex-col gap-1.5">
      <a
        href={release.url}
        download={store ? undefined : fileName}
        target={store ? '_blank' : undefined}
        rel={store ? 'noopener noreferrer' : undefined}
        className="group block outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <span
          className={`${shape} transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:scale-[0.98] ${
            tone === 'gold'
              ? 'bg-accent text-ink group-hover:bg-[#ffd655]'
              : 'border-2 border-[#e6ebf0] bg-night text-text group-hover:border-white group-hover:bg-[#1a212b]'
          }`}
        >
          <Icon className="h-5 w-5 shrink-0" />
          Download for {release.label}
        </span>
      </a>
      {meta && <span className="text-center text-xs font-medium text-[#a9b3c1] sm:pl-1 sm:text-left">{meta}</span>}
    </div>
  )
}

export function AndroidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.86 3.22A11.4 11.4 0 0 0 12 8.2c-1.77 0-3.43.35-4.92.94L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.6 10.6 0 0 0 1 18h22a10.6 10.6 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
    </svg>
  )
}

export function WindowsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M3 5.1l7.4-1v7.2H3V5.1zm8.3-1.1L21 2.6v8.7h-9.7V4zM3 12.7h7.4v7.2L3 18.9v-6.2zm8.3 0H21v8.7l-9.7-1.4v-7.3z" />
    </svg>
  )
}
