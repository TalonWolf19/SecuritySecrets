'use client'
import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'

// Posts to /api/newsletter. Works without JS (plain form post + redirect to ?subscribed=1);
// with JS it submits in place and shows the result.
export default function NewsletterForm() {
  const [status, setStatus] = useState('idle') // idle | sending | done | error

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('subscribed') === '1') setStatus('done')
  }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setStatus('sending')
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      setStatus(res.ok ? 'done' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <p role="status" className="inline-flex items-center gap-3 text-lg">
        <span className="w-8 h-8 rounded-full bg-safe/15 text-safe flex items-center justify-center"><Check className="w-4 h-4" aria-hidden="true" /></span>
        You&apos;re subscribed. See you on Friday.
      </p>
    )
  }

  return (
    <form action="/api/newsletter" method="post" onSubmit={onSubmit} className="w-full">
      <div className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="nl-email" className="sr-only">Email address</label>
        <input
          id="nl-email"
          name="email"
          type="email"
          maxLength={254}
          required
          autoComplete="email"
          placeholder="you@email.com"
          className="flex-1 min-h-12 rounded-full bg-void/80 border border-line px-5 text-base text-fg placeholder:text-dim/70 focus:outline-none focus-visible:border-signal focus-visible:ring-2 focus-visible:ring-signal/30"
        />
        <button type="submit" disabled={status === 'sending'} className="min-h-12 px-6 rounded-full bg-signal text-void font-medium hover:bg-[#5CEFFF] transition-colors disabled:opacity-60">
          {status === 'sending' ? 'Subscribing…' : 'Subscribe'}
        </button>
      </div>
      {/* Bait for bots: hidden from people and screen readers. */}
      <div hidden>
        <label htmlFor="nl-website">Leave this empty</label>
        <input id="nl-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-6 text-sm text-alert">
        {status === 'error' && 'That didn’t go through. Please try again in a moment.'}
      </p>
    </form>
  )
}
