import { Linkedin, Mail, Github, Twitter, MapPin, ArrowUpRight } from 'lucide-react'
import ContactForm from './contact-form'
import PageHeader from '@/components/page-header'
import { SOCIAL } from '@/lib/site'

export const metadata = {
  title: 'Contact',
  description: 'Work, speaking, collaborations, or a good security question: get in touch.',
  alternates: { canonical: '/contact' },
}

const channels = [
  { href: `mailto:${SOCIAL.email}`, icon: Mail, label: 'Email', detail: SOCIAL.email },
  { href: SOCIAL.linkedin, icon: Linkedin, label: 'LinkedIn', detail: 'Connect professionally', external: true },
  { href: SOCIAL.github, icon: Github, label: 'GitHub', detail: 'Code and detections', external: true },
  { href: SOCIAL.twitter, icon: Twitter, label: 'Twitter / X', detail: 'Short takes', external: true },
]

export default function ContactPage() {
  return (
    <>
      <PageHeader
        glow="signal"
        kicker="Contact"
        title="Let's talk security."
        intro="Work, speaking, collaborations, or just a good security question: drop a note."
      />

      <div className="container-x grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="reveal glass rounded-3xl p-6 sm:p-10">
          <ContactForm />
        </div>

        <aside className="reveal" style={{ '--d': '100ms' }} aria-labelledby="elsewhere-h">
          <h2 id="elsewhere-h" className="label">Elsewhere</h2>
          <ul className="mt-5 grid gap-3">
            {channels.map(({ href, icon: Icon, label, detail, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="group flex items-center gap-4 rounded-2xl border border-line bg-deep/70 p-4 hover:border-signal/40 transition-colors"
                >
                  <span className="w-11 h-11 shrink-0 rounded-xl border border-line bg-surface flex items-center justify-center text-dim group-hover:text-signal group-hover:border-signal/40 transition-colors">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-semibold group-hover:text-signal transition-colors">{label}</span>
                    <span className="block font-mono text-xs text-dim break-words">{detail}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-dim group-hover:text-signal transition-colors" aria-hidden="true" />
                  {external && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-dim">
            <MapPin className="w-4 h-4 text-signal" aria-hidden="true" /> India · remote-friendly · GMT+5:30
          </p>
        </aside>
      </div>
    </>
  )
}
