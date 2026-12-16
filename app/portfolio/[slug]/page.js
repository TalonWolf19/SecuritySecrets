import Link from 'next/link'
import { notFound } from 'next/navigation'
import GithubSlugger from 'github-slugger'
import { ArrowLeft, ArrowRight, ExternalLink, FileDown } from 'lucide-react'
import { getAllProjects, getProjectBySlug, markdownToHtml, splitSections } from '@/lib/content'
import { Pill } from '@/components/pill'
import { ButtonLink } from '@/components/button'
import Toc from '@/components/toc'
import CodeCopy from '@/components/code-copy'
import JsonLd from '@/components/json-ld'
import { AUTHOR, absoluteUrl } from '@/lib/site'

export async function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }) {
  const p = getProjectBySlug((await params).slug)
  if (!p) return {}
  const url = `/portfolio/${p.slug}`
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: p.title, description: p.description, url, publishedTime: p.date, authors: [AUTHOR.name] },
  }
}

// T1021.002 -> https://attack.mitre.org/techniques/T1021/002/
const attackUrl = (id) => `https://attack.mitre.org/${id.startsWith('TA') ? 'tactics' : 'techniques'}/${id.replace('.', '/')}/`

export default async function ProjectPage({ params }) {
  const project = getProjectBySlug((await params).slug)
  if (!project) return notFound()

  // Each `##` section becomes a numbered step. A case study without sections renders as one body.
  const slugger = new GithubSlugger()
  const raw = splitSections(project.content)
  const introPart = raw.find((s) => !s.title)
  const introHtml = introPart ? await markdownToHtml(introPart.body) : null
  const steps = await Promise.all(
    raw.filter((s) => s.title).map(async (s) => ({ id: slugger.slug(s.title), title: s.title, html: await markdownToHtml(s.body) }))
  )
  const fallbackHtml = steps.length || introHtml ? null : await markdownToHtml(project.content)

  const all = getAllProjects()
  const index = all.findIndex((p) => p.slug === project.slug)
  const next = all[(index + 1) % all.length]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: project.title,
    description: project.description,
    datePublished: project.date,
    url: absoluteUrl(`/portfolio/${project.slug}`),
    author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url },
    keywords: project.tags.join(', '),
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <CodeCopy />

      <article>
        {/* ── Header ── */}
        <header className="relative overflow-hidden border-b border-line">
          <div className="absolute inset-0 grid-fade opacity-50" aria-hidden="true" />
          <div className="absolute inset-x-0 -top-16 sm:-top-[72px] h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(0,229,255,0.10),transparent_62%)] pointer-events-none" aria-hidden="true" />
          <div className="container-x relative pt-8 sm:pt-12 pb-14 sm:pb-20">
            <Link href="/portfolio" className="inline-flex items-center gap-2 min-h-11 font-mono text-[13px] text-dim hover:text-signal transition-colors">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> All case studies
            </Link>

            <div className="max-w-4xl mt-8">
              <p className="rise flex flex-wrap items-center gap-3 font-mono text-xs text-dim">
                <Pill variant="signal">Case study</Pill>
                {project.date && <time dateTime={project.date}>{formatDate(project.date)}</time>}
                {steps.length > 0 && (<><span aria-hidden="true">·</span><span>{steps.length} steps</span></>)}
              </p>
              <h1 className="rise mt-6 font-display font-semibold tracking-tight text-4xl sm:text-[56px] leading-[1.04]" style={{ '--d': '80ms' }}>{project.title}</h1>
              {project.description && <p className="rise mt-6 max-w-3xl text-lg sm:text-xl text-dim leading-relaxed" style={{ '--d': '160ms' }}>{project.description}</p>}
              {project.tags?.length > 0 && (
                <ul className="rise mt-8 flex flex-wrap gap-2" style={{ '--d': '220ms' }} aria-label="Tags">
                  {project.tags.map((t) => (<li key={t}><Pill>{t}</Pill></li>))}
                </ul>
              )}
              {(project.link || project.pdf) && (
                <div className="rise mt-8 flex flex-wrap gap-3" style={{ '--d': '280ms' }}>
                  {project.pdf && <ButtonLink href={project.pdf}><FileDown className="w-4 h-4" aria-hidden="true" /> Download PDF</ButtonLink>}
                  {project.link && <ButtonLink href={project.link} variant="ghost"><ExternalLink className="w-4 h-4" aria-hidden="true" /> Reference link</ButtonLink>}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── Body ── */}
        <div className="container-x mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
          <div className="min-w-0 max-w-[46rem]">
            {introHtml && <div className="prose-cyber mb-14" dangerouslySetInnerHTML={{ __html: introHtml }} />}
            {fallbackHtml ? (
              <div className="prose-cyber" dangerouslySetInnerHTML={{ __html: fallbackHtml }} />
            ) : (
              <ol className="relative">
                {steps.map((s, i) => (
                  <li key={s.id} className="relative pl-14 sm:pl-16 pb-14 last:pb-0">
                    {i < steps.length - 1 && <span className="absolute left-[19px] top-12 bottom-0 w-px bg-gradient-to-b from-line to-line/30" aria-hidden="true" />}
                    <span className="absolute left-0 top-0 w-10 h-10 rounded-xl border border-line bg-surface flex items-center justify-center font-mono text-sm text-signal" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h2 id={s.id} className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight leading-tight scroll-mt-28 pt-1">{s.title}</h2>
                    <div className="prose-cyber mt-5" dangerouslySetInnerHTML={{ __html: s.html }} />
                  </li>
                ))}
              </ol>
            )}
          </div>

          <aside>
            <div className="lg:sticky lg:top-28 space-y-6">
              {steps.length > 1 && (
                <div className="hidden lg:block">
                  <Toc headings={steps.map((s) => ({ id: s.id, text: s.title, depth: 2 }))} title="Investigation steps" />
                </div>
              )}

              {(project.techniques.length > 0 || project.tactics.length > 0) && (
                <section className="glass rounded-2xl p-5" aria-labelledby="attack-h">
                  <h2 id="attack-h" className="label">MITRE ATT&amp;CK</h2>
                  <ul className="mt-4 space-y-2.5">
                    {project.tactics.map((id) => (
                      <li key={id}>
                        <a href={attackUrl(id)} target="_blank" rel="noreferrer" className="group flex items-baseline gap-2.5 text-sm">
                          <span className="font-mono text-xs text-signal shrink-0">{id}</span>
                          <span className="text-dim group-hover:text-fg transition-colors">Tactic<span className="sr-only"> (opens in a new tab)</span></span>
                        </a>
                      </li>
                    ))}
                    {project.techniques.map((t) => (
                      <li key={t.id}>
                        <a href={attackUrl(t.id)} target="_blank" rel="noreferrer" className="group flex items-baseline gap-2.5 text-sm">
                          <span className="font-mono text-xs text-pulse-soft shrink-0">{t.id}</span>
                          <span className="text-dim group-hover:text-fg transition-colors leading-snug">{t.name || 'View technique'}<span className="sr-only"> (opens in a new tab)</span></span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.code.length > 0 && (
                <p className="glass rounded-2xl p-5 text-sm text-dim">
                  <span className="label block mb-2">Detection logic</span>
                  {project.code.length} {project.code.length === 1 ? 'query' : 'queries'} in{' '}
                  {Array.from(new Set(project.code.map((c) => c.lang.toUpperCase()))).join(', ')}, ready to copy.
                </p>
              )}
            </div>
          </aside>
        </div>
      </article>

      {/* ── Next case study ── */}
      {next && next.slug !== project.slug && (
        <section className="section container-x" aria-label="Next case study">
          <Link href={`/portfolio/${next.slug}`} className="group relative block overflow-hidden rounded-[2rem] border border-line bg-deep p-8 sm:p-12 hover:border-signal/40 transition-colors">
            <div className="absolute inset-0 grid-fade opacity-40" aria-hidden="true" />
            <div className="absolute -top-32 -right-20 w-[380px] h-[380px] rounded-full bg-pulse/15 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="label">Next case study</p>
                <h2 className="mt-3 font-display text-2xl sm:text-4xl font-semibold tracking-tight leading-tight group-hover:text-signal transition-colors">{next.title}</h2>
                <p className="mt-3 text-dim line-clamp-2">{next.description}</p>
              </div>
              <span className="w-14 h-14 rounded-full border border-line flex items-center justify-center group-hover:border-signal/50 group-hover:text-signal transition-colors" aria-hidden="true">
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        </section>
      )}
    </>
  )
}

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}
