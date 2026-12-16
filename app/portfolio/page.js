import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Pill } from '@/components/pill'
import PageHeader from '@/components/page-header'
import { getAllProjects } from '@/lib/content'

export const metadata = {
  title: 'Portfolio',
  description: 'Threat hunts, detection engineering, incident analysis and SOC tooling: real work from security operations.',
  alternates: { canonical: '/portfolio' },
}

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '')

export default function PortfolioPage() {
  const projects = getAllProjects()

  return (
    <>
      <PageHeader
        glow="signal"
        kicker="Portfolio"
        title="My work, in the field."
        intro="Threat hunts, detection engineering, incident analysis and SOC tooling: real work from security operations."
      />

      <div className="container-x">
        {projects.length === 0 ? (
          <p className="glass rounded-3xl py-16 text-center text-lg text-dim">Case studies are being written up. Check back soon.</p>
        ) : (
          <ol className="grid gap-5">
            {projects.map((p, i) => (
              <li key={p.slug} className="reveal" style={{ '--d': `${i * 80}ms` }}>
                <Link
                  href={`/portfolio/${p.slug}`}
                  className="group relative grid gap-6 rounded-3xl border border-line bg-deep/70 p-6 sm:p-8 md:grid-cols-[4.5rem_1fr_1fr] md:gap-8 hover:border-signal/40 transition-colors overflow-hidden"
                >
                  <div className="absolute inset-0 grid-fade opacity-0 group-hover:opacity-40 transition-opacity duration-500" aria-hidden="true" />
                  <div className="relative">
                    <span className="font-mono text-sm text-signal" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <p className="mt-1 font-mono text-xs text-dim">{fmt(p.date)}</p>
                  </div>
                  <div className="relative">
                    <h2 className="font-display text-2xl sm:text-[28px] font-semibold leading-tight group-hover:text-signal transition-colors">{p.title}</h2>
                    {p.tags?.length > 0 && (
                      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tags">
                        {p.tags.slice(0, 4).map((t) => (<li key={t}><Pill>{t}</Pill></li>))}
                      </ul>
                    )}
                  </div>
                  <div className="relative flex flex-col">
                    <p className="text-dim leading-relaxed">{p.description}</p>
                    {p.techniques.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="MITRE ATT&CK techniques">
                        {p.techniques.map((t) => <li key={t.id}><Pill variant="pulse">{t.id}</Pill></li>)}
                      </ul>
                    )}
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-fg group-hover:text-signal transition-colors">
                      Read the case study <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  )
}
