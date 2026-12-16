'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from '@/components/logo'

const links = [
  { href: '/learning-paths', label: 'Learning Paths' },
  { href: '/blog', label: 'Research' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/about', label: 'About' },
]

export default function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header className={`sticky top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 border-b ${scrolled || open ? 'bg-void/75 backdrop-blur-xl border-line' : 'bg-transparent border-transparent'}`}>
      <div className="container-x h-16 sm:h-[72px] flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg">
          <Logo className="w-8 h-8" title="" />
          <span className="font-display text-[17px] font-semibold tracking-tight">Security Secrets</span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => {
              const active = isActive(l.href)
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative inline-flex items-center min-h-11 px-4 text-[14px] font-medium transition-colors ${active ? 'text-fg' : 'text-dim hover:text-fg'}`}
                  >
                    {l.label}
                    <span
                      aria-hidden="true"
                      className={`absolute left-4 right-4 -bottom-0.5 h-px bg-signal origin-left transition-transform duration-500 ${active ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                  </Link>
                </li>
              )
            })}
            <li className="ml-3">
              <Link href="/contact" className="inline-flex items-center min-h-11 px-5 rounded-full text-[14px] font-medium border border-line hover:border-signal/50 hover:text-signal transition-colors">
                Contact
              </Link>
            </li>
          </ul>
        </nav>

        <button
          className="md:hidden w-11 h-11 -mr-2 flex items-center justify-center rounded-lg text-fg"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="md:hidden border-t border-line">
          <ul className="container-x py-3 flex flex-col">
            {[...links, { href: '/contact', label: 'Contact' }].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? 'page' : undefined}
                  className={`flex items-center min-h-12 text-lg font-display ${isActive(l.href) ? 'text-signal' : 'text-fg'}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
