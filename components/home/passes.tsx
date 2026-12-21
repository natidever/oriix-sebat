'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import styles from './home.module.css'

const PASSES = 48

/** Grey is where most software stops at code, hot is the intelligence we build in beyond it. */
export function Passes() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let queued = 0
    const sync = () => {
      queued = 0
      const { top, height } = el.getBoundingClientRect()
      const vh = window.innerHeight
      const progress = Math.min(1, Math.max(0, (vh * 0.95 - top) / (vh * 0.5 + height * 0.4)))
      el.style.setProperty('--pass', (progress * PASSES).toFixed(2))
    }
    const onScroll = () => {
      queued ||= requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(queued)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div ref={ref} className={styles.slabs} aria-hidden="true">
      {Array.from({ length: PASSES }, (_, i) => (
        <i key={i} style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  )
}
