'use client'

import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import styles from './home.module.css'

export type Project = { name: string; type: string; year: string; image: string; link: string }

/** Each project is a plate; the next one slides over it and pushes it back in space. */
export function WorkStack({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = ref.current
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = Array.from(list.children) as HTMLElement[]
    let queued = 0
    const sync = () => {
      queued = 0
      const tops = items.map((item) => item.getBoundingClientRect().top)
      items.forEach((item, i) => {
        if (i === items.length - 1) return
        const covered = 1 - (tops[i + 1] - tops[i]) / item.offsetHeight
        item.style.setProperty('--covered', Math.min(1, Math.max(0, covered)).toFixed(3))
      })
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
    <ol ref={ref} className={styles.stack}>
      {projects.map((project) => (
        <li key={project.name}>
          <a href={project.link} target="_blank" rel="noreferrer" className={styles.workPlate}>
            <div className={styles.workInfo}>
              <h3>{project.name}</h3>
              <p>
                {project.type}, {project.year}
              </p>
              <span className={styles.visit}>
                Visit site <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </div>
            <div className={styles.workShot}>
              <img src={project.image} alt={`${project.name} home page`} loading="lazy" />
            </div>
          </a>
        </li>
      ))}
    </ol>
  )
}
