'use client'
import { useEffect, useImperativeHandle, useRef } from 'react'

// Cloudflare Turnstile widget. Renders nothing until NEXT_PUBLIC_TURNSTILE_SITE_KEY is set;
// the server side is assertHuman() in lib/form-security.js.
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''

const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let script = null

function loadScript() {
  script ??= new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = SRC
    el.async = true
    el.onload = () => resolve(window.turnstile)
    el.onerror = () => {
      script = null
      el.remove()
      reject(new Error('Turnstile did not load'))
    }
    document.head.appendChild(el)
  })
  return script
}

export default function Turnstile({ ref, onToken }) {
  const host = useRef(null)
  const widget = useRef(null)

  useImperativeHandle(ref, () => ({
    reset: () => { if (widget.current) window.turnstile.reset(widget.current) },
  }), [])

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return
    let gone = false
    loadScript()
      .then((turnstile) => {
        if (gone) return
        widget.current = turnstile.render(host.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'dark',
          callback: onToken,
          'expired-callback': () => onToken(''),
          'error-callback': () => onToken(''),
        })
      })
      .catch((err) => console.error(err))
    return () => {
      gone = true
      if (widget.current) window.turnstile.remove(widget.current)
      widget.current = null
    }
  }, [onToken])

  return TURNSTILE_SITE_KEY ? <div ref={host} className="min-h-[65px]" /> : null
}
