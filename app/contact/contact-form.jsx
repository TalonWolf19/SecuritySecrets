'use client'
import { useState } from 'react'
import { Send, Check } from 'lucide-react'

export default function ContactForm() {
  const [state, setState] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  const onChange = (e) => setState((s) => ({ ...s, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      })
      if (!res.ok) throw new Error('Failed to send')
      setStatus('sent')
      setState({ name: '', email: '', subject: '', message: '' })
    } catch (err) {
      setStatus('error')
      setError(err.message || 'Something went wrong')
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-semibold text-white">Send a message</h2>
        <p className="text-sm text-slate-400 mt-1">I reply to all serious inquiries within 2 business days.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Name" name="name" value={state.name} onChange={onChange} required />
        <Field label="Email" name="email" type="email" value={state.email} onChange={onChange} required />
      </div>
      <Field label="Subject" name="subject" value={state.subject} onChange={onChange} required />
      <div className="flex flex-col gap-2">
        <label className="text-xs uppercase tracking-wider text-slate-500">Message</label>
        <textarea
          name="message"
          value={state.message}
          onChange={onChange}
          required
          rows={6}
          className="w-full rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400/50 focus:bg-white/[0.05] transition resize-none"
          placeholder="Tell me what's on your mind..."
        />
      </div>
      <div className="flex items-center justify-between gap-3 pt-2">
        <div className="text-xs">
          {status === 'sent' && <span className="text-emerald-400 inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Message sent — I'll get back to you soon.</span>}
          {status === 'error' && <span className="text-rose-400">{error || 'Something went wrong.'}</span>}
        </div>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#4F8EF7] to-[#9B59F5] text-sm font-medium text-white shadow-lg shadow-violet-500/20 hover:-translate-y-0.5 transition disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send message'} <Send className="w-4 h-4" />
        </button>
      </div>
    </form>
  )
}

function Field({ label, ...props }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs uppercase tracking-wider text-slate-500">{label}</label>
      <input
        {...props}
        className="w-full h-11 rounded-2xl bg-white/[0.03] border border-white/10 px-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400/50 focus:bg-white/[0.05] transition"
      />
    </div>
  )
}
