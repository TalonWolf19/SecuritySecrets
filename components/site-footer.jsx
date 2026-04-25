import Link from 'next/link'
import { Linkedin, Mail, Github, Rss } from 'lucide-react'
import Logo from '@/components/logo'

const LINKEDIN = process.env.NEXT_PUBLIC_LINKEDIN_URL || 'https://linkedin.com'
const GITHUB = process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com'

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <Logo className="w-8 h-8" />
            <span className="text-[15px] font-semibold tracking-tight">Security<span className="gradient-text">Secrets</span></span>
          </div>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">Decoding Cyber Threats. Simplifying Security. A place for SOC insights, beginner-friendly guides, and structured learning paths.</p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-3">Explore</div>
          <div className="flex flex-col gap-2 text-sm text-slate-300">
            <Link href="/blog" className="hover:text-white">Blog</Link>
            <Link href="/portfolio" className="hover:text-white">Portfolio</Link>
            <Link href="/learning-paths" className="hover:text-white">Learning Paths</Link>
            <Link href="/about" className="hover:text-white">About</Link>
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-3">Connect</div>
          <div className="flex items-center gap-3">
            <a href={LINKEDIN} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full border border-white/10 hover:border-violet-400/40 hover:bg-white/5 flex items-center justify-center transition"><Linkedin className="w-4 h-4" /></a>
            <a href={GITHUB} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full border border-white/10 hover:border-violet-400/40 hover:bg-white/5 flex items-center justify-center transition"><Github className="w-4 h-4" /></a>
            <a href="/rss.xml" target="_blank" rel="noreferrer" aria-label="RSS feed" className="w-9 h-9 rounded-full border border-white/10 hover:border-orange-400/40 hover:bg-white/5 flex items-center justify-center transition"><Rss className="w-4 h-4" /></a>
            <Link href="/contact" className="w-9 h-9 rounded-full border border-white/10 hover:border-violet-400/40 hover:bg-white/5 flex items-center justify-center transition"><Mail className="w-4 h-4" /></Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div>© {new Date().getFullYear()} securitysecrets.in — built with care.</div>
          <div>Decoding Cyber Threats. Simplifying Security.</div>
        </div>
      </div>
    </footer>
  )
}
