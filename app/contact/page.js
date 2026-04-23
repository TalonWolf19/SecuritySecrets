import BentoCard from '@/components/bento-card'
import { Pill } from '@/components/pill'
import ContactForm from './contact-form'
import { Linkedin, Mail, Github, Twitter, MapPin } from 'lucide-react'

export const metadata = { title: 'Contact — Security Secrets' }

const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@securitysecrets.in'
const LINKEDIN = process.env.NEXT_PUBLIC_LINKEDIN_URL || 'https://linkedin.com'
const GITHUB = process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com'
const TWITTER = process.env.NEXT_PUBLIC_TWITTER_URL || 'https://twitter.com'

export default function ContactPage() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-20">
      <header className="mb-10 fade-in-up">
        <Pill variant="accent" className="mb-4">Contact</Pill>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">Let's talk <span className="gradient-text">security.</span></h1>
        <p className="text-slate-400 mt-3 max-w-2xl">Work, speaking, collaborations, or just a good security question — drop a note.</p>
      </header>

      <div className="grid grid-cols-12 gap-4">
        <BentoCard className="col-span-12 lg:col-span-8 fade-in-up delay-100" padding="p-7 sm:p-10">
          <ContactForm />
        </BentoCard>

        <div className="col-span-12 lg:col-span-4 grid gap-4">
          <BentoCard href={`mailto:${EMAIL}`} className="fade-in-up delay-200" topGradient>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4F8EF7] to-[#9B59F5] flex items-center justify-center">
                <Mail className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">Email</div>
                <div className="text-xs text-slate-400 mt-0.5">{EMAIL}</div>
              </div>
            </div>
          </BentoCard>

          <BentoCard href={LINKEDIN} className="fade-in-up delay-300">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center">
                <Linkedin className="w-4 h-4 text-blue-300" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">LinkedIn</div>
                <div className="text-xs text-slate-400 mt-0.5">Connect professionally</div>
              </div>
            </div>
          </BentoCard>

          <div className="grid grid-cols-2 gap-4">
            <BentoCard href={GITHUB} className="fade-in-up delay-400">
              <Github className="w-4 h-4 text-slate-300 mb-2" />
              <div className="text-xs text-slate-400">GitHub</div>
            </BentoCard>
            <BentoCard href={TWITTER} className="fade-in-up delay-400">
              <Twitter className="w-4 h-4 text-slate-300 mb-2" />
              <div className="text-xs text-slate-400">Twitter / X</div>
            </BentoCard>
          </div>

          <BentoCard className="fade-in-up delay-500">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <MapPin className="w-3.5 h-3.5" /> India · remote-friendly · GMT+5:30
            </div>
          </BentoCard>
        </div>
      </div>
    </div>
  )
}
