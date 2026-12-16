'use client'
import { useEffect } from 'react'

// Turns on the copy buttons that lib/content.js puts in each code frame. One delegated listener
// per page; the buttons stay hidden when JS is off or the Clipboard API isn't available.
export default function CodeCopy() {
  useEffect(() => {
    if (!navigator.clipboard) return
    document.querySelectorAll('[data-copy]').forEach((b) => b.removeAttribute('hidden'))
    const timers = new Set()

    const onClick = async (e) => {
      const btn = e.target.closest?.('[data-copy]')
      if (!btn) return
      const code = btn.closest('.code-frame')?.querySelector('pre')
      if (!code) return
      try {
        await navigator.clipboard.writeText(code.innerText.replace(/\n$/, ''))
        btn.textContent = 'Copied'
        btn.dataset.state = 'copied'
      } catch {
        // Clipboard refused (e.g. page not focused): select the code so the reader can copy it by hand.
        const range = document.createRange()
        range.selectNodeContents(code)
        const sel = window.getSelection()
        sel.removeAllRanges()
        sel.addRange(range)
        btn.textContent = 'Selected: press Ctrl+C'
      }
      const t = setTimeout(() => { btn.textContent = 'Copy'; delete btn.dataset.state; timers.delete(t) }, 1800)
      timers.add(t)
    }

    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      timers.forEach(clearTimeout)
    }
  }, [])

  return null
}
