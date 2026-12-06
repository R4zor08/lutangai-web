import type React from 'react'

/**
 * Arrow-key movement for a radiogroup of buttons: arrows step through the options (wrapping), Home and End
 * jump to the ends, and the newly selected option takes focus. Only the selected option is in the tab order.
 */
export function rovingKeyDown(e: React.KeyboardEvent<HTMLElement>, index: number, count: number, select: (i: number) => void) {
  let next: number
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      next = (index + 1) % count
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      next = (index - 1 + count) % count
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = count - 1
      break
    default:
      return
  }
  e.preventDefault()
  select(next)
  const radios = e.currentTarget.closest('[role="radiogroup"]')?.querySelectorAll<HTMLElement>('[role="radio"]')
  radios?.[next]?.focus()
}
