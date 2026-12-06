import React from 'react'

/** The game's wordmark: LUTANG in white, AI in gold, heavy italic with a hard ink shadow. */
export function Wordmark({ size = 'lg' }: { size?: 'lg' | 'sm' }) {
  const lg = size === 'lg'
  return (
    <div className="inline-flex select-none flex-col items-start" aria-label="LUTANGAI" role="img">
      <div className="flex items-center gap-2 sm:gap-3">
        <RunnerMark className={lg ? 'h-10 w-10 sm:h-12 sm:w-12' : 'h-5 w-5 sm:h-6 sm:w-6'} />
        <span
          className={`font-display leading-[0.85] font-black italic tracking-tight ${lg ? 'text-[44px] sm:text-[56px]' : 'text-[20px] sm:text-2xl'}`}
          style={{ textShadow: lg ? '3px 3px 0 #11151B, 5px 5px 0 #0b0e12' : '2px 2px 0 #11151B', WebkitTextStroke: '1.5px #11151B' }}
        >
          <span className="text-text">LUTANG</span>
          <span className="text-accent">AI</span>
        </span>
      </div>
      {lg && (
        <div className="mt-2 flex w-full items-center gap-1.5 pl-12 sm:pl-[60px]" aria-hidden>
          <span className="h-1.5 flex-1 -skew-x-[30deg] bg-accent" />
          <span className="h-1.5 w-6 -skew-x-[30deg] bg-accent/70" />
          <span className="h-1.5 w-3 -skew-x-[30deg] bg-accent/40" />
        </div>
      )}
    </div>
  )
}

/** A runner silhouette inside two curved gravity arrows. */
function RunnerMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M8 18 A18 18 0 0 1 38 12" fill="none" stroke="#FFC928" strokeWidth="4" strokeLinecap="square" />
      <path d="M34 6 L42 12 L33 16 Z" fill="#FFC928" />
      <path d="M40 30 A18 18 0 0 1 10 36" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="square" />
      <path d="M14 42 L6 36 L15 32 Z" fill="#FFFFFF" />
      <g fill="#FFFFFF" stroke="#11151B" strokeWidth="1.2">
        <rect x="21" y="13" width="7" height="7" />
        <path d="M20 21 h8 l2 7 h-3 l-1 -3 l-2 4 l3 6 h-3 l-3 -5 l-3 5 h-3 l4 -8 z" />
      </g>
    </svg>
  )
}
