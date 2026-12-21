import { Plus, Send } from 'lucide-react'
import type { Viewport } from 'next'
import { Mona_Sans } from 'next/font/google'
import Link from 'next/link'
import { AgentStage } from '@/components/home/agent-stage'
import { GLYPH_PATH, GLYPH_VIEWBOX } from '@/components/home/glyph'
import styles from '@/components/home/home.module.css'
import { Passes } from '@/components/home/passes'
import { WorkStack, type Project } from '@/components/home/work-stack'

const mona = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-mona' })

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0B0C0D',
}

const projects: Project[] = [
  { name: 'Aaron Events', type: 'Orthodox wedding planner', year: '2025', image: '/projects/aaron-events.png', link: 'https://aaron-events.netlify.app/' },
  { name: 'BlockBar', type: 'Rare wines and liqueurs', year: '2025', image: '/projects/black-bar.png', link: 'https://blockbar.com/' },
  { name: 'Carra Market', type: 'Lottery platform with physical prizes', year: '2025', image: '/projects/carra.png', link: 'https://carramarket.com/' },
  { name: 'Maraki Cleaning Service', type: 'Cleaning service for corporates and homes', year: '2024', image: '/projects/maraki-cleaning-service.png', link: 'https://marakicleaning.netlify.app/' },
]

const stages = [
  { title: 'Understand', text: 'What your company does, who it serves, and what the website has to say about it.' },
  { title: 'Design', text: 'One clear direction, drawn around you and shown to you early.' },
  { title: 'Refine', text: 'Layout, detail, copy and interaction, gone over again and again.' },
  { title: 'Finish', text: 'A person looks at the whole of it and decides whether it is ready.' },
]

const questions = [
  {
    q: 'Where does AI come in?',
    a: 'Sebat uses AI across the whole project, from strategy and design to copy, development and detail. It lets us go back over every part of a website far more times than we could by hand.',
  },
  {
    q: 'Will it look AI-generated?',
    a: 'No. We design around your company and its requirements first. Our AI then refines the layout, details, copy and interactions, and a person judges the result, until it feels distinctly yours.',
  },
  {
    q: 'We already have a website. Why change it?',
    a: 'Because it is often where a new client or partner looks first. If it makes the company look smaller than it is, it is working against you.',
  },
  {
    q: 'Who has the final say?',
    a: 'You decide what is right for your company. We decide when the work is good enough to carry our name. It goes live when both are true.',
  },
]

function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={GLYPH_VIEWBOX} aria-hidden="true">
      <path d={GLYPH_PATH} />
    </svg>
  )
}

export default function Page() {
  return (
    <main data-world="graphite" className={`${styles.home} ${mona.variable}`}>
      <header className={styles.header}>
        <a href="#top" className={styles.logo} aria-label="Sebat home">
          <Mark />
          <span>Sebat</span>
        </a>
        <nav className={styles.nav} aria-label="Main navigation">
          <a href="#sebat">Sebat</a>
          <a href="#approach">Approach</a>
          <a href="#work">Work</a>
          <a href="#questions">Questions</a>
        </nav>
        <Link href="/start-project" className={styles.headerAction}>
          Start a project
        </Link>
      </header>

      <AgentStage />

      <section id="approach" className={styles.approach} aria-labelledby="approach-title">
        <h2 id="approach-title" className={styles.display}>
          Most websites stop at good enough. We carry on.
        </h2>
        <Passes />
        <ol className={styles.stages}>
          {stages.map((stage) => (
            <li key={stage.title}>
              <h3>{stage.title}</h3>
              <p>{stage.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="work" className={styles.work} aria-labelledby="work-title">
        <h2 id="work-title" className={styles.display}>
          Selected work
        </h2>
        <WorkStack projects={projects} />
      </section>

      <section id="questions" className={styles.faq} aria-labelledby="questions-title">
        <h2 id="questions-title" className={styles.display}>
          Questions worth asking.
        </h2>
        <div className={styles.questions}>
          {questions.map(({ q, a }, i) => (
            <details key={q} name="questions" open={i === 0}>
              <summary>
                {q}
                <Plus size={26} strokeWidth={1.75} aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="studio" className={styles.closing} aria-labelledby="closing-title">
        <Mark className={styles.closingMark} />
        <h2 id="closing-title" className={styles.closingTitle}>
          Let your website catch up with your company.
        </h2>
        <div className={styles.closingActions}>
          <Link href="/start-project" className={styles.plateButton}>
            Start a project
          </Link>
          <a href="mailto:sebat@oriix.net" className={styles.mail}>
            sebat@oriix.net
          </a>
        </div>
        <footer className={styles.footer}>
          <p>
            Sebat is a design and technology studio in Addis Ababa, founded in 2024 and part of Oriix.
          </p>
          <p>© 2026 Sebat</p>
          <a href="#top">Back to top</a>
        </footer>
      </section>

      <a href="https://t.me/Oriix_Support" target="_blank" rel="noopener noreferrer" className={styles.telegram} aria-label="Contact support on Telegram">
        <Send size={20} aria-hidden="true" />
      </a>
    </main>
  )
}
