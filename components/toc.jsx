'use client'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

// "On this page" list for long reads. Highlights the heading currently at the top of the viewport.
export default function Toc({ headings, title = 'On this page' }) {
  const [active, setActive] = useState(headings[0]?.id)

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean)
    if (!els.length || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-96px 0px -65% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [headings])

  return (
    <nav aria-label={title}>
      <p className="label">{title}</p>
      <ol className="mt-4 border-l border-line">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? 'location' : undefined}
              className={cn(
                '-ml-px block border-l py-1.5 text-sm leading-snug transition-colors',
                h.depth === 3 ? 'pl-7' : 'pl-4',
                active === h.id ? 'border-signal text-fg' : 'border-transparent text-dim hover:text-fg'
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
