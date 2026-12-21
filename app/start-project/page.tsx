import type { Metadata, Viewport } from 'next'
import { Mona_Sans } from 'next/font/google'
import Link from 'next/link'
import { GLYPH_PATH, GLYPH_VIEWBOX } from '@/components/home/glyph'
import styles from '@/components/home/home.module.css'
import { WaitlistForm } from '@/components/home/waitlist-form'

const mona = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-mona' })

export const metadata: Metadata = {
  title: 'Sebat | Early access',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0B0C0D',
}

export default function StartProjectPage() {
  return (
    <main data-world="graphite" className={`${styles.home} ${styles.waitlist} ${mona.variable}`}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo} aria-label="Sebat home">
          <svg viewBox={GLYPH_VIEWBOX} aria-hidden="true">
            <path d={GLYPH_PATH} />
          </svg>
          <span>Sebat</span>
        </Link>
        <span />
        <Link href="/" className={styles.headerAction}>
          Back to home
        </Link>
      </header>

      <section className={styles.waitlistBody} aria-labelledby="waitlist-title">
        <h1 id="waitlist-title" className={styles.display}>
          Sebat opens soon.
        </h1>
        <p className={styles.waitlistLead}>
          We are taking on a small number of companies first. Leave your email and we will be in touch when we open.
        </p>
        <WaitlistForm />
      </section>
    </main>
  )
}
