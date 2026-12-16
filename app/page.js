import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import HeroGlobe from '@/components/hero-globe'
import { ButtonLink } from '@/components/button'
import SectionHeading from '@/components/section-heading'
import PostCover from '@/components/post-cover'
import NewsletterForm from '@/components/newsletter-form'
import { Pill } from '@/components/pill'
import { getAllProjects } from '@/lib/content'
import { getPostSummaries, postHref, isExternalPost } from '@/lib/posts'
import { MEDIUM_REVALIDATE } from '@/lib/medium'
import { learningPaths, withTiers } from '@/content/learning-paths'
import { profile } from '@/content/profile'

export const metadata = { alternates: { canonical: '/' } }

// Picks up new Medium stories hourly.
export const revalidate = MEDIUM_REVALIDATE

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '')

export default async function HomePage() {
  const posts = await getPostSummaries()
  const projects = getAllProjects()
  const [lead, ...morePosts] = posts
  const caseStudy = projects.find((p) => p.code.length) || projects[0]
  const otherProjects = projects.filter((p) => p !== caseStudy)
  const paths = learningPaths.map((p) => ({ ...p, nodes: withTiers(p) }))
  const topicCount = paths.reduce((n, p) => n + p.nodes.length, 0)

  return (
    <>
      {/* ───────────── HERO ───────────── */}
      <section className="relative -mt-16 sm:-mt-[72px] min-h-[100svh] flex items-center overflow-hidden" aria-labelledby="hero-title">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_40%,rgba(0,229,255,0.10),transparent_60%),radial-gradient(ellipse_60%_50%_at_20%_80%,rgba(139,92,246,0.12),transparent_60%)]" aria-hidden="true" />
        <div className="absolute inset-0 grid-fade opacity-60" aria-hidden="true" />
        <div className="absolute top-1/2 -translate-y-1/2 right-[-30%] sm:right-[-16%] lg:right-[-4%] xl:right-[2%] w-[120vw] sm:w-[80vw] lg:w-[50vw] max-w-[780px] aspect-square opacity-45 sm:opacity-60 lg:opacity-100">
          <HeroGlobe />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-void pointer-events-none" aria-hidden="true" />

        <div className="container-x relative w-full pt-32 pb-24">
          <div className="max-w-3xl">
            <p className="rise label flex items-center gap-3" style={{ '--d': '100ms' }}>
              <span className="relative flex w-2 h-2" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-safe animate-ping opacity-60 motion-reduce:hidden" />
                <span className="relative w-2 h-2 rounded-full bg-safe" />
              </span>
              Abhijit Singh · Security Operations
            </p>
            <h1 id="hero-title" className="mt-6 font-display font-semibold uppercase tracking-[-0.035em] leading-[0.95] text-[clamp(2.5rem,6vw,5.5rem)]">
              <span className="rise block" style={{ '--d': '200ms' }}>Decoding cyber threats.</span>
              <span className="rise block text-signal" style={{ '--d': '340ms' }}>Simplifying security.</span>
            </h1>
            <p className="rise mt-8 max-w-xl text-lg sm:text-xl text-dim leading-relaxed" style={{ '--d': '480ms' }}>
              Real-world cybersecurity insights, practical security research, and interactive learning paths to help you build your career in cybersecurity.
            </p>
            <div className="rise mt-10 flex flex-wrap gap-3" style={{ '--d': '620ms' }}>
              <ButtonLink href="/learning-paths" magnetic>Explore Learning Paths <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></ButtonLink>
              <ButtonLink href="/blog" variant="secondary" magnetic>Read Security Research</ButtonLink>
              <ButtonLink href="/portfolio" variant="ghost" magnetic>View My Portfolio</ButtonLink>
            </div>
          </div>

          <dl className="rise mt-20 grid grid-cols-3 max-w-xl border-t border-line pt-6" style={{ '--d': '800ms' }}>
            {[[paths.length, 'career paths'], [topicCount, 'roadmap topics'], [posts.length + projects.length, 'articles & case studies']].map(([n, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-3xl sm:text-4xl font-semibold">{n}</dd>
                <dd className="mt-1 text-sm text-dim">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────────── LEARNING PATHS (signature) ───────────── */}
      <section className="section relative" aria-labelledby="paths-h">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <SectionHeading
              eyebrow="Interactive learning paths"
              title={<span id="paths-h">Build your career, one skill at a time.</span>}
              intro="Four connected skill trees, from your first subnet to detection engineering. Every topic comes with exercises, tools, certifications and progress you can track."
            />
            <div className="reveal"><ButtonLink href="/learning-paths" variant="ghost">Open the roadmaps <ArrowRight className="w-4 h-4" aria-hidden="true" /></ButtonLink></div>
          </div>

          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {paths.map((p, i) => (
              <li key={p.id} className="reveal" style={{ '--d': `${i * 90}ms` }}>
                <Link href={`/learning-paths#${p.id}`} className="group glass glass-hover relative flex h-full flex-col rounded-3xl p-6 overflow-hidden">
                  <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full blur-3xl opacity-20 group-hover:opacity-35 transition-opacity duration-500" style={{ background: p.accent }} aria-hidden="true" />
                  <PathGlyph path={p} />
                  <p className="mt-6 font-mono text-xs text-dim">{String(i + 1).padStart(2, '0')} · {p.nodes.length} topics</p>
                  <h3 className="mt-2 font-display text-xl font-semibold leading-snug">{p.title}</h3>
                  <p className="mt-3 text-[15px] text-dim leading-relaxed flex-1">{p.outcome}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="First topics">
                    {p.nodes.slice(0, 3).map((n) => <li key={n.id}><Pill>{n.title}</Pill></li>)}
                  </ul>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: p.accent === '#8B5CF6' ? '#A78BFA' : p.accent }}>
                    Start this path <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container-x"><div className="fade-rule" /></div>

      {/* ───────────── RESEARCH ───────────── */}
      {lead && (
        <section className="section" aria-labelledby="research-h">
          <div className="container-x">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <SectionHeading eyebrow="Security research" title={<span id="research-h">Plain-English security, explained properly.</span>} />
              <div className="reveal"><ButtonLink href="/blog" variant="ghost">All articles <ArrowRight className="w-4 h-4" aria-hidden="true" /></ButtonLink></div>
            </div>

            <div className="mt-14 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <PostLink post={lead} className="reveal group glass glass-hover rounded-3xl overflow-hidden flex flex-col">
                <div className="relative aspect-[16/8] overflow-hidden">
                  <PostCover slug={lead.slug} category={lead.category} image={lead.thumb} className="absolute inset-0 w-full h-full transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <div className="p-7 sm:p-9">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-dim">
                    <Pill variant="signal">{lead.category}</Pill><span>{fmt(lead.date)}</span>{lead.readTime && <><span aria-hidden="true">·</span><span>{lead.readTime}</span></>}
                  </div>
                  <h3 className="mt-4 font-display text-2xl sm:text-3xl font-semibold leading-tight group-hover:text-signal transition-colors">{lead.title}</h3>
                  <p className="mt-3 text-dim leading-relaxed">{lead.excerpt}</p>
                </div>
              </PostLink>

              <ul className="grid gap-6">
                {morePosts.slice(0, 2).map((p, i) => (
                  <li key={p.slug} className="reveal" style={{ '--d': `${(i + 1) * 100}ms` }}>
                    <PostLink post={p} className="group glass glass-hover h-full rounded-3xl overflow-hidden grid grid-cols-[120px_1fr] sm:grid-cols-[160px_1fr]">
                      <div className="relative overflow-hidden"><PostCover slug={p.slug} category={p.category} image={p.thumb} className="absolute inset-0 w-full h-full" /></div>
                      <div className="p-5 sm:p-6">
                        <p className="font-mono text-xs text-dim">{[p.category, p.readTime].filter(Boolean).join(' · ')}</p>
                        <h3 className="mt-2 font-display text-lg font-semibold leading-snug group-hover:text-signal transition-colors">{p.title}</h3>
                        <p className="mt-2 text-sm text-dim line-clamp-2">{p.excerpt}</p>
                      </div>
                    </PostLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* ───────────── PORTFOLIO ───────────── */}
      {caseStudy && (
        <section className="section relative bg-deep border-y border-line overflow-hidden" aria-labelledby="work-h">
          <div className="absolute inset-0 grid-fade opacity-50" aria-hidden="true" />
          <div className="container-x relative">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <SectionHeading eyebrow="From the SOC" title={<span id="work-h">Real work. Real detections.</span>} intro="Threat hunts, detection engineering and phishing analysis, written up as investigations." />
              <div className="reveal"><ButtonLink href="/portfolio" variant="ghost">View the portfolio <ArrowRight className="w-4 h-4" aria-hidden="true" /></ButtonLink></div>
            </div>

            <div className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
              <Link href={`/portfolio/${caseStudy.slug}`} className="reveal group rounded-3xl border border-line bg-void/70 overflow-hidden hover:border-signal/40 transition-colors">
                <div className="flex items-center justify-between gap-3 px-5 h-11 border-b border-line">
                  <span className="font-mono text-xs text-dim">detection logic · {caseStudy.code[0]?.lang || 'notes'}</span>
                  <span className="flex gap-1.5" aria-hidden="true"><span className="w-2.5 h-2.5 rounded-full bg-line" /><span className="w-2.5 h-2.5 rounded-full bg-line" /><span className="w-2.5 h-2.5 rounded-full bg-line" /></span>
                </div>
                {caseStudy.code[0] && (
                  <pre className="px-5 py-5 overflow-x-auto font-mono text-[13px] leading-7 text-fg/85"><code>{caseStudy.code[0].code}</code></pre>
                )}
                <div className="px-6 pb-7 pt-2">
                  <h3 className="font-display text-2xl font-semibold leading-tight group-hover:text-signal transition-colors">{caseStudy.title}</h3>
                  <p className="mt-3 text-dim">{caseStudy.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">{caseStudy.tags.map((t) => <li key={t}><Pill>{t}</Pill></li>)}</ul>
                </div>
              </Link>

              <ul className="grid gap-6">
                {otherProjects.map((p, i) => (
                  <li key={p.slug} className="reveal" style={{ '--d': `${(i + 1) * 100}ms` }}>
                    <Link href={`/portfolio/${p.slug}`} className="group flex h-full flex-col rounded-3xl border border-line bg-void/70 p-6 hover:border-signal/40 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-signal transition-colors">{p.title}</h3>
                        <ArrowUpRight className="w-5 h-5 text-dim shrink-0 group-hover:text-signal transition-colors" aria-hidden="true" />
                      </div>
                      <p className="mt-3 text-sm text-dim line-clamp-3">{p.description}</p>
                      {p.techniques.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="MITRE ATT&CK techniques">
                          {p.techniques.map((t) => <li key={t.id}><Pill variant="pulse">{t.id}</Pill></li>)}
                        </ul>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* ───────────── ABOUT ───────────── */}
      <section className="section" aria-labelledby="about-h">
        <div className="container-x grid gap-14 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            eyebrow="About Abhijit"
            title={<span id="about-h">Practitioner by day. Educator by night.</span>}
            intro={profile.intro[0]}
          >
            <div className="mt-8"><ButtonLink href="/about" variant="secondary">More about me <ArrowRight className="w-4 h-4" aria-hidden="true" /></ButtonLink></div>
          </SectionHeading>
          <ul className="reveal grid grid-cols-2 gap-3" aria-label="Specialisations">
            {profile.specializations.slice(0, 6).map((s, i) => (
              <li key={s.title} className="glass rounded-2xl p-5">
                <span className="font-mono text-xs text-dim">{String(i + 1).padStart(2, '0')}</span>
                <p className="mt-2 font-display font-semibold leading-snug">{s.title}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── NEWSLETTER ───────────── */}
      <section className="container-x" aria-labelledby="news-h">
        <div className="reveal relative overflow-hidden rounded-[2rem] border border-line bg-surface px-6 py-14 sm:px-14">
          <div className="absolute -top-32 -right-20 w-[420px] h-[420px] rounded-full bg-signal/10 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-40 -left-20 w-[420px] h-[420px] rounded-full bg-pulse/15 blur-3xl" aria-hidden="true" />
          <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="label">Newsletter</p>
              <h2 id="news-h" className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight">Weekly security tips in plain English</h2>
              <p className="mt-3 text-dim">No degree required. One email, every Friday. Unsubscribe anytime.</p>
            </div>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  )
}

// Members-only Medium stories open on Medium; everything else has a page on this site.
function PostLink({ post, className, children }) {
  if (isExternalPost(post)) {
    return (
      <a href={postHref(post)} target="_blank" rel="noreferrer" className={className}>
        {children}<span className="sr-only"> (opens on Medium in a new tab)</span>
      </a>
    )
  }
  return <Link href={postHref(post)} className={className}>{children}</Link>
}

// Mini skill tree used on the path cards: one dot per topic, rows by tier.
function PathGlyph({ path }) {
  const tiers = []
  path.nodes.forEach((n) => { (tiers[n.tier] ||= []).push(n) })
  const w = 220, h = 96, rowH = h / Math.max(tiers.length, 1)
  const pos = {}
  tiers.forEach((row, ti) => row.forEach((n, i) => { pos[n.id] = [((i + 1) / (row.length + 1)) * w, rowH * ti + rowH / 2] }))
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-24" aria-hidden="true">
      {path.nodes.flatMap((n) => n.requires.map((r) => (
        <line key={`${r}-${n.id}`} x1={pos[r][0]} y1={pos[r][1]} x2={pos[n.id][0]} y2={pos[n.id][1]} stroke={path.accent} strokeOpacity="0.35" strokeWidth="1.2" />
      )))}
      {path.nodes.map((n) => (
        <g key={n.id}>
          <circle cx={pos[n.id][0]} cy={pos[n.id][1]} r="7" fill={path.accent} opacity="0.15" />
          <circle cx={pos[n.id][0]} cy={pos[n.id][1]} r="3" fill={path.accent} />
        </g>
      ))}
    </svg>
  )
}
