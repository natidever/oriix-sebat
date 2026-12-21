'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { GLYPH_PATH, GLYPH_VIEWBOX } from './glyph'
import styles from './home.module.css'
import type { SevenScene } from './seven-scene'

const clamp = (v: number) => Math.min(1, Math.max(0, v))

export function AgentStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const crewRef = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    const section = crewRef.current
    if (!canvas || !stage || !section) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let scene: SevenScene | undefined
    let cancelled = false
    let queued = 0

    const sync = () => {
      queued = 0
      const { top } = section.getBoundingClientRect()
      const vh = window.innerHeight
      const open = clamp((vh * 0.92 - top) / (vh * 0.92))
      stage.style.setProperty('--open', open.toFixed(3))
      scene?.setOpen(open)
    }
    const onScroll = () => {
      queued ||= requestAnimationFrame(sync)
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }

    // Only draw while the stage is on screen.
    const visibility = new IntersectionObserver(([entry]) => scene?.setRunning(entry.isIntersecting))

    import('./seven-scene')
      .then(({ createSevenScene }) => {
        if (cancelled) return
        scene = createSevenScene(canvas, { still })
        setReady(true)
        sync()
        visibility.observe(stage)
      })
      .catch(() => {
        // No WebGL: the flat mark underneath the canvas stays visible.
      })

    sync()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelled = true
      cancelAnimationFrame(queued)
      visibility.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onPointer)
      scene?.dispose()
    }
  }, [])

  return (
    <div ref={stageRef} className={styles.stage}>
      <div className={styles.viewport} aria-hidden="true">
        <svg className={styles.flatMark} data-hidden={ready} viewBox={GLYPH_VIEWBOX}>
          <path d={GLYPH_PATH} />
        </svg>
        <canvas ref={canvasRef} className={styles.canvas} data-ready={ready} />
      </div>

      <section id="top" className={styles.hero}>
        <h1 className={styles.headline}>
          <span className={styles.headStart}>Taken all</span> <span className={styles.headEnd}>the way.</span>
        </h1>
        <div className={styles.promise}>
          <p className={styles.promiseLead}>You run a serious operation. We build the systems that run it.</p>
          <p className={styles.promiseNote}>Sebat builds complex software systems for established Ethiopian companies.</p>
          <Link href="/start-project" className={styles.plateButton}>
            Start a project
          </Link>
        </div>
      </section>

      <section id="sebat" ref={crewRef} className={styles.crew} aria-labelledby="sebat-title">
        <div className={styles.crewPin}>
          <div className={styles.crewHead}>
            <h2 id="sebat-title" className={styles.crewTitle}>
              Sebat. Complete, by design.
            </h2>
            <p>
              Sebat is Amharic for seven, the number of completeness. We go beyond code: every system we build is
              given intelligence, so it understands your operations and works alongside your people.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
