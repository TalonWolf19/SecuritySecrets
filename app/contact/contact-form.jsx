'use client'
import { useRef, useState } from 'react'
import { Send, Check } from 'lucide-react'
import { Button } from '@/components/button'
import Turnstile, { TURNSTILE_SITE_KEY } from '@/components/turnstile'

export default function ContactForm() {
  const [state, setState] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')
  const [token, setToken] = useState('')
  const turnstile = useRef(null)

  const onChange = (e) => setState((s) => ({ ...s, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (TURNSTILE_SITE_KEY && !token) {
      setStatus('error')
      setError('Please complete the human check.')
      return
    }
    const website = new FormData(e.currentTarget).get('website')
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...state, website, turnstileToken: token }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ? `${data.error.replace(/\.$/, '')}.` : 'Your message could not be sent.')
      }
      setStatus('sent')
      setState({ name: '', email: '', subject: '', message: '' })
    } catch (err) {
      setStatus('error')
      setError(err.message)
    } finally {
      // Each token works once.
      setToken('')
      turnstile.current?.reset()
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate={false}>
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">Send a message</h2>
        <p className="mt-2 text-dim">I reply to all serious inquiries within 2 business days.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <Field label="Name" name="name" autoComplete="name" value={state.name} onChange={onChange} maxLength={100} required />
        <Field label="Email" name="email" type="email" autoComplete="email" value={state.email} onChange={onChange} maxLength={254} required />
      </div>
      <Field label="Subject" name="subject" value={state.subject} onChange={onChange} maxLength={150} required />
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-message" className="label">Message</label>
        <textarea
          id="contact-message"
          name="message"
          value={state.message}
          onChange={onChange}
          required
          rows={7}
          maxLength={5000}
          className={`${fieldClass} py-3 resize-y`}
          placeholder="Tell me what's on your mind..."
        />
      </div>
      {/* Bait for bots: hidden from people and screen readers. */}
      <div hidden>
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <Turnstile ref={turnstile} onToken={setToken} />
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="text-base" role="status" aria-live="polite">
          {status === 'sent' && <span className="text-safe inline-flex items-center gap-1.5"><Check className="w-4 h-4" aria-hidden="true" /> Message sent. I&apos;ll get back to you soon.</span>}
          {status === 'error' && <span className="text-alert">{error}</span>}
        </div>
        <Button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'} <Send className="w-4 h-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  )
}

const fieldClass = 'w-full rounded-xl bg-void/70 border border-line px-4 text-base text-fg placeholder:text-dim/70 transition-colors hover:border-dim/40 focus:outline-none focus-visible:border-signal focus-visible:ring-2 focus-visible:ring-signal/30'

function Field({ label, name, ...props }) {
  const id = `contact-${name}`
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={name} {...props} className={`${fieldClass} min-h-12`} />
    </div>
  )
}
