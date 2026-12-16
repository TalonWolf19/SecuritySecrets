import Link from 'next/link'
import { Linkedin, Mail, Github, Rss } from 'lucide-react'
import Logo from '@/components/logo'
import { SOCIAL, SITE_TAGLINE } from '@/lib/site'

const icon = 'w-11 h-11 rounded-full border border-line flex items-center justify-center text-dim hover:text-signal hover:border-signal/50 transition-colors'

const columns = [
  { title: 'Learn', links: [['/learning-paths', 'Learning Paths'], ['/learning-paths#fundamentals', 'Fundamentals'], ['/learning-paths#soc-analyst', 'SOC Analyst'], ['/learning-paths#cloud-security', 'Cloud Security']] },
  { title: 'Read', links: [['/blog', 'Security Research'], ['/portfolio', 'Portfolio'], ['/rss.xml', 'RSS feed']] },
  { title: 'About', links: [['/about', 'About Abhijit'], ['/contact', 'Contact']] },
]

export default function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t border-line bg-deep">
      <div className="container-x py-16 grid gap-12 lg:grid-cols-[1.4fr_2fr]">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <Logo className="w-8 h-8" title="" />
            <span className="font-display text-lg font-semibold">Security Secrets</span>
          </div>
          <p className="text-dim max-w-sm">{SITE_TAGLINE} Plain-English security, real SOC insight and structured routes into the field.</p>
          <div className="mt-6 flex items-center gap-2">
            <a href={SOCIAL.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className={icon}><Linkedin className="w-4 h-4" /></a>
            <a href={SOCIAL.github} target="_blank" rel="noreferrer" aria-label="GitHub" className={icon}><Github className="w-4 h-4" /></a>
            <a href="/rss.xml" aria-label="RSS feed" className={icon}><Rss className="w-4 h-4" /></a>
            <Link href="/contact" aria-label="Contact" className={icon}><Mail className="w-4 h-4" /></Link>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="label mb-4">{c.title}</h2>
              <ul className="space-y-1">
                {c.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="inline-flex min-h-9 items-center text-[15px] text-fg/85 hover:text-signal transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-dim">
          <p>© {new Date().getFullYear()} Abhijit Singh · securitysecrets.in</p>
          <p className="font-mono text-[13px]">{SITE_TAGLINE}</p>
        </div>
      </div>
    </footer>
  )
}
