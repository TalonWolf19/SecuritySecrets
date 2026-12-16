'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Adds `is-in` to every `.reveal` element as it scrolls into view. One IntersectionObserver for the
// page, plus a MutationObserver so elements rendered later (filters, tabs) are picked up too.
// CSS only hides `.reveal` when JS is running and motion is allowed.
export default function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    )
    const watch = (root) => {
      if (root.nodeType !== 1) return
      if (root.matches?.('.reveal:not(.is-in)')) io.observe(root)
      root.querySelectorAll?.('.reveal:not(.is-in)').forEach((el) => io.observe(el))
    }
    watch(document.body)
    const mo = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach(watch)
    })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [pathname])

  return null
}
