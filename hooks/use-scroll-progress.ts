'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'

/**
 * Progress of a tall element through the viewport, 0 → 1.
 *
 * 0 is the moment the element's top reaches the top of the viewport, 1 is when
 * its bottom does — i.e. exactly the window in which a sticky child stays
 * pinned. Reads are batched into a single rAF so a fast scroll can't queue up
 * more work than the compositor can drain.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0)
  const frame = useRef<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const measure = () => {
      frame.current = null
      const rect = el.getBoundingClientRect()
      // The distance the element travels while a sticky child is pinned.
      const travel = rect.height - window.innerHeight
      if (travel <= 0) {
        setProgress(rect.top <= 0 ? 1 : 0)
        return
      }
      const p = -rect.top / travel
      setProgress(p < 0 ? 0 : p > 1 ? 1 : p)
    }

    const onScroll = () => {
      if (frame.current !== null) return
      frame.current = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame.current !== null) cancelAnimationFrame(frame.current)
    }
  }, [ref])

  return progress
}
