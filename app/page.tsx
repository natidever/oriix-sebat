import { Plus, Send } from 'lucide-react'
import type { Viewport } from 'next'
import { Mona_Sans } from 'next/font/google'
import Link from 'next/link'
import { AgentStage } from '@/components/home/agent-stage'
import { GLYPH_PATH, GLYPH_VIEWBOX } from '@/components/home/glyph'
import { Passes } from '@/components/home/passes'
import styles from '@/components/home/home.module.css'

const mona = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-mona' })

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0B0C0D',
}

const stages = [
  { title: 'Remembers', text: 'Every record, decision and exception becomes context the system can draw on.' },
  { title: 'Understands', text: 'It reads its own data and tells you what is happening in your company, in plain language.' },
  { title: 'Anticipates', text: 'It flags the delay, the shortage or the risk before someone has to go looking for it.' },
  { title: 'Acts', text: 'Routine decisions are handled for you. People step in where judgement matters.' },
]

const questions = [
  {
    q: 'How do you work?',
    a: 'Sebat runs as a software factory. Your requirements move through a production line of AI and automated tooling, from architecture to code, tests and deployment, with quality checks at every stage. Engineers review the work and decide when it is ready. It is how we deliver complex systems reliably and fast.',
  },
  {
    q: 'What do you mean by intelligence?',
    a: 'We go beyond code. The systems we build understand their own data, notice what people would miss and handle routine decisions, so your software does more than store and display information. It helps run the company.',
  },
  {
    q: 'We already have software. Why change it?',
    a: 'Because systems built to get by become the thing holding a company back. If your operations have outgrown your tools, they are working against you.',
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
          <a href="#questions">Questions</a>
        </nav>
        <Link href="/start-project" className={styles.headerAction}>
          Start a project
        </Link>
      </header>

      <AgentStage />

      <section id="approach" className={styles.approach} aria-labelledby="approach-title">
        <h2 id="approach-title" className={styles.display}>
          We go beyond code. We give your system intelligence.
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
          Let your systems catch up with your company.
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
            Sebat is a technology studio in Addis Ababa, part of Oriix.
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
