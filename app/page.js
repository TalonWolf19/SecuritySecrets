import Link from 'next/link'
import BentoCard from '@/components/bento-card'
import { Pill } from '@/components/pill'
import { GradientButton } from '@/components/gradient-button'
import { getAllPosts } from '@/lib/content'
import { ArrowRight, BookOpen, Sparkles, Route, Terminal, Shield, Mail, Activity } from 'lucide-react'

export default function HomePage() {
  const posts = getAllPosts()
  const latest = posts[0]

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-20">
      {/* HERO BENTO */}
      <section className="grid grid-cols-12 gap-4 auto-rows-[minmax(140px,auto)]">
        {/* Main hero card */}
        <BentoCard className="col-span-12 lg:col-span-8 lg:row-span-2 min-h-[380px] fade-in-up" padding="p-8 sm:p-12">
          <div className="absolute inset-0 opacity-[0.18] pointer-events-none">
            <div className="absolute inset-0 animated-gradient blur-3xl" />
          </div>
          <div className="absolute inset-0 grid-bg opacity-[0.4]" />
          <div className="relative h-full flex flex-col justify-between gap-8">
            <div>
              <Pill variant="accent" className="mb-5"><Sparkles className="w-3 h-3" /> securitysecrets.in</Pill>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05] text-white">
                Decoding Cyber Threats.<br />
                <span className="gradient-text">Simplifying Security.</span>
              </h1>
              <p className="mt-5 text-slate-400 text-base sm:text-lg max-w-xl leading-relaxed">
                Security Operations Analyst · Cybersecurity Writer. Plain-English guides, real-world SOC insights, and structured paths into the field.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <GradientButton href="/blog" variant="primary">Read the Blog <ArrowRight className="w-4 h-4" /></GradientButton>
              <GradientButton href="/portfolio" variant="ghost">View My Work</GradientButton>
            </div>
          </div>
        </BentoCard>

        {/* Latest post */}
        <BentoCard href={latest ? `/blog/${latest.slug}` : '/blog'} className="col-span-12 sm:col-span-6 lg:col-span-4 fade-in-up delay-100" topGradient>
          <div className="flex items-center gap-2 text-xs text-violet-300 mb-3"><BookOpen className="w-3.5 h-3.5" /> Latest on the blog</div>
          <h3 className="text-lg font-semibold text-white leading-snug mb-2">{latest?.title || 'Coming soon'}</h3>
          <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{latest?.excerpt}</p>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <Pill>{latest?.category}</Pill>
            <span>·</span>
            <span>{latest?.readTime}</span>
          </div>
        </BentoCard>

        {/* Skills snapshot */}
        <BentoCard className="col-span-12 sm:col-span-6 lg:col-span-4 fade-in-up delay-200">
          <div className="flex items-center gap-2 text-xs text-blue-300 mb-3"><Activity className="w-3.5 h-3.5" /> Skills snapshot</div>
          <h3 className="text-lg font-semibold text-white mb-3">Day-to-day toolkit</h3>
          <div className="flex flex-wrap gap-1.5">
            {['SIEM', 'Splunk', 'Sentinel', 'KQL', 'Threat Hunting', 'MITRE ATT&CK', 'Incident Response', 'Log Analysis'].map((s) => (
              <Pill key={s} variant="glow">{s}</Pill>
            ))}
          </div>
        </BentoCard>

        {/* Learning paths teaser */}
        <BentoCard href="/learning-paths" className="col-span-12 sm:col-span-6 lg:col-span-4 fade-in-up delay-300">
          <div className="flex items-center gap-2 text-xs text-emerald-300 mb-3"><Route className="w-3.5 h-3.5" /> Learning paths</div>
          <h3 className="text-lg font-semibold text-white mb-2">Pick a path. Start today.</h3>
          <p className="text-sm text-slate-400 mb-4">Beginner, SOC Analyst, or Red Team — structured roadmaps with milestones, tools, and certs.</p>
          <div className="flex gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
            <span className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(79,142,247,0.8)]" />
            <span className="w-2 h-2 rounded-full bg-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.8)]" />
          </div>
        </BentoCard>

        {/* CTA / Portfolio teaser */}
        <BentoCard href="/portfolio" className="col-span-12 sm:col-span-6 lg:col-span-4 fade-in-up delay-400" topGradient>
          <div className="flex items-center gap-2 text-xs text-violet-300 mb-3"><Terminal className="w-3.5 h-3.5" /> Portfolio</div>
          <h3 className="text-lg font-semibold text-white mb-2">Real work. Real detections.</h3>
          <p className="text-sm text-slate-400">Threat hunts, detection engineering, phishing campaign analysis — the kind of work a SOC lives on.</p>
        </BentoCard>

        {/* About teaser */}
        <BentoCard href="/about" className="col-span-12 sm:col-span-6 lg:col-span-4 fade-in-up delay-500">
          <div className="flex items-center gap-2 text-xs text-blue-300 mb-3"><Shield className="w-3.5 h-3.5" /> About</div>
          <h3 className="text-lg font-semibold text-white mb-2">Practitioner + educator</h3>
          <p className="text-sm text-slate-400">I spend my days triaging alerts and my weekends writing about what I learn. This site is where both meet.</p>
        </BentoCard>
      </section>

      {/* NEWSLETTER BENTO */}
      <section className="mt-5 grid grid-cols-12 gap-4">
        <BentoCard className="col-span-12 lg:col-span-8 min-h-[180px] fade-in-up" padding="p-8 sm:p-10">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gradient-to-br from-[#4F8EF7]/20 to-[#9B59F5]/20 blur-3xl" />
          <div className="relative flex flex-col lg:flex-row lg:items-center gap-6 justify-between">
            <div>
              <Pill variant="accent" className="mb-3"><Mail className="w-3 h-3" /> Newsletter</Pill>
              <h3 className="text-2xl font-semibold text-white">Weekly security tips in plain English</h3>
              <p className="text-slate-400 mt-1">No degree required. One email, every Friday. Unsubscribe anytime.</p>
            </div>
            <NewsletterForm />
          </div>
        </BentoCard>

        <BentoCard href="/contact" className="col-span-12 lg:col-span-4 fade-in-up delay-200" topGradient>
          <div className="text-xs text-violet-300 mb-3">Get in touch</div>
          <h3 className="text-lg font-semibold text-white mb-2">Work, speaking, collaborations</h3>
          <p className="text-sm text-slate-400">Drop a note — happy to chat about SOC work, detection engineering, or writing.</p>
          <div className="mt-4 inline-flex items-center gap-1 text-sm text-violet-300">Contact <ArrowRight className="w-3.5 h-3.5" /></div>
        </BentoCard>
      </section>
    </div>
  )
}

function NewsletterForm() {
  return (
    <form
      className="flex w-full lg:w-auto gap-2"
      action="/api/newsletter"
      method="post"
    >
      <input
        name="email"
        type="email"
        required
        placeholder="you@email.com"
        className="flex-1 lg:w-72 h-11 px-4 rounded-full bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400/50 focus:bg-white/[0.07] transition"
      />
      <button
        type="submit"
        className="h-11 px-5 rounded-full text-sm font-medium bg-gradient-to-r from-[#4F8EF7] to-[#9B59F5] text-white shadow-lg shadow-violet-500/20 hover:-translate-y-0.5 transition"
      >Subscribe</button>
    </form>
  )
}
