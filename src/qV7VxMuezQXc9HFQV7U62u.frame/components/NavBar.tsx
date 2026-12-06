import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

import { Wordmark } from './Wordmark'
import { scrollToSection } from './scroll'

/**
 * Slim and sticky: logo left, the five sections centred, gold Download right.
 * The link for the section under the middle of the screen is lit. On phones the links fold into Menu.
 */
export function NavBar() {
  const active = useActiveSection(SECTIONS.map((s) => s.id))
  const [open, setOpen] = useState(false)
  const reduced = !!useReducedMotion()
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    scrollToSection(id, reduced)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-night/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-10">
        <a href="#home" onClick={go('home')} className="min-w-0 shrink rounded-[2px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
          <Wordmark size="sm" />
        </a>

        <ul className="mx-auto hidden items-center gap-0.5 xl:flex">
          {SECTIONS.map((s) => {
            const on = active === s.id
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={go(s.id)}
                  aria-current={on ? 'location' : undefined}
                  className={`font-display relative flex h-14 items-center px-3 text-[17px] font-bold tracking-wide uppercase outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-accent xl:px-3.5 ${
                    on ? 'text-text' : 'text-muted hover:text-text'
                  }`}
                >
                  {s.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-3 bottom-0 h-[3px] origin-left bg-accent transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] xl:inset-x-3.5 ${
                      on ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 xl:ml-0">
          <a
            href="#download"
            onClick={go('download')}
            className="font-display clip-angle-sm flex h-9 items-center bg-accent px-2.5 text-[14px] font-bold tracking-wide whitespace-nowrap text-ink uppercase outline-none transition-[background-color,transform] duration-150 ease-out hover:bg-[#ffd655] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.97] sm:px-4 sm:text-base"
          >
            Download
          </a>
          <button
            ref={menuButton}
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
            className="font-display flex h-9 w-9 items-center justify-center rounded-[3px] border border-white/20 text-text uppercase outline-none focus-visible:outline-2 focus-visible:outline-accent sm:w-auto sm:gap-1.5 sm:px-3 sm:text-base xl:hidden"
          >
            {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            id="mobile-menu"
            initial={reduced ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-x-0 top-full border-b border-white/10 bg-night px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 xl:hidden"
          >
            {SECTIONS.map((s) => {
              const on = active === s.id
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={go(s.id)}
                    aria-current={on ? 'location' : undefined}
                    className={`font-display flex h-12 items-center gap-3 border-b border-white/5 text-xl font-bold tracking-wide uppercase outline-none focus-visible:outline-2 focus-visible:outline-accent ${
                      on ? 'text-accent' : 'text-text'
                    }`}
                  >
                    {s.label}
                  </a>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}

/** Which section crosses the middle band of the screen. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (hit) setActive(hit.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids.join(',')])
  return active
}

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'gameplay', label: 'Gameplay' },
  { id: 'characters', label: 'Characters' },
  { id: 'maps', label: 'Maps' },
]
