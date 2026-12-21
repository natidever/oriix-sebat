'use client'

import { useState, type FormEvent } from 'react'
import { supabase } from '@/lib/supabase'
import styles from './home.module.css'

type Status = 'idle' | 'sending' | 'done' | 'error'

export function WaitlistForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus('error')
      setMessage('Enter a valid email address.')
      return
    }
    setStatus('sending')
    const { error } = await supabase.from('sebat').insert([{ email: value }])
    if (error) {
      console.error('Waitlist submission error:', error)
      setStatus('error')
      setMessage('Something went wrong. Please try again.')
      return
    }
    setStatus('done')
  }

  if (status === 'done') {
    return (
      <p className={styles.waitlistDone} role="status">
        You are on the list. We will write to {email.trim()} when Sebat opens.
      </p>
    )
  }

  return (
    <form className={styles.waitlistForm} onSubmit={submit} noValidate>
      <label htmlFor="waitlist-email" className={styles.srOnly}>
        Email address
      </label>
      <input
        id="waitlist-email"
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          if (status === 'error') setStatus('idle')
        }}
        aria-invalid={status === 'error'}
        aria-describedby={status === 'error' ? 'waitlist-error' : undefined}
        required
      />
      <button type="submit" className={styles.plateButton} disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Get early access'}
      </button>
      {status === 'error' && (
        <p id="waitlist-error" className={styles.waitlistError} role="alert">
          {message}
        </p>
      )}
    </form>
  )
}
