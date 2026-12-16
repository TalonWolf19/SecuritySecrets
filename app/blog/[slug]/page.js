import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { getAllPosts, getPostBySlug, getHeadings, markdownToHtml } from '@/lib/content'
import { getMediumPosts } from '@/lib/medium'
import { getMediumPost, getPostSummaries, postHref, isExternalPost } from '@/lib/posts'
import { Pill } from '@/components/pill'
import PostCover from '@/components/post-cover'
import Toc from '@/components/toc'
import CodeCopy from '@/components/code-copy'
import JsonLd from '@/components/json-ld'
import { AUTHOR, SITE_NAME, absoluteUrl } from '@/lib/site'

// Medium stories are re-checked hourly; new ones render on first visit.
export const revalidate = 3600 // same as MEDIUM_REVALIDATE; Next.js needs a literal here

export async function generateStaticParams() {
  const medium = (await getMediumPosts()).filter((p) => p.full)
  return [...getAllPosts(), ...medium].map((p) => ({ slug: p.slug }))
}

// One shape for both sources. Medium copies point their canonical URL at Medium, the original.
async function loadArticle(slug) {
  const local = getPostBySlug(slug)
  if (local) {
    return {
      ...local,
      source: 'local',
      html: await markdownToHtml(local.content),
      headings: getHeadings(local.content),
      canonical: absoluteUrl(`/blog/${local.slug}`),
    }
  }
  const medium = await getMediumPost(slug)
  return medium ? { ...medium, canonical: medium.url } : null
}

export async function generateMetadata({ params }) {
  const post = await loadArticle((await params).slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: post.canonical },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: [AUTHOR.name],
      ...(post.cover ? { images: [post.cover] } : {}),
    },
  }
}

export default async function BlogPost({ params }) {
  const post = await loadArticle((await params).slug)
  if (!post) return notFound()
  const fromMedium = post.source === 'medium'
  const related = (await getPostSummaries()).filter((p) => p.slug !== post.slug).slice(0, 3)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated,
    url: post.canonical,
    mainEntityOfPage: post.canonical,
    author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url },
    publisher: { '@type': 'Person', name: AUTHOR.name },
    keywords: post.tags.join(', '),
    isPartOf: { '@type': 'Blog', name: SITE_NAME },
    ...(post.cover ? { image: post.cover } : {}),
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <CodeCopy />

      <article>
        {/* ── Header ── */}
        <header className="relative">
          <div className="absolute inset-x-0 -top-16 sm:-top-[72px] h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(0,229,255,0.09),transparent_62%)] pointer-events-none" aria-hidden="true" />
          <div className="container-x relative pt-8 sm:pt-12">
            <Link href="/blog" className="inline-flex items-center gap-2 min-h-11 font-mono text-[13px] text-dim hover:text-signal transition-colors">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> All research
            </Link>

            <div className="max-w-3xl mt-8">
              <div className="rise flex flex-wrap items-center gap-3 font-mono text-xs text-dim">
                <Pill variant="signal">{fromMedium ? post.tags[0] || 'Medium' : post.category}</Pill>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                {post.readTime && (<><span aria-hidden="true">·</span><span>{post.readTime}</span></>)}
              </div>
              <h1 className="rise mt-6 font-display font-semibold tracking-tight text-4xl sm:text-[56px] leading-[1.04]" style={{ '--d': '80ms' }}>{post.title}</h1>
              {post.excerpt && !fromMedium && <p className="rise mt-6 text-lg sm:text-xl text-dim leading-relaxed" style={{ '--d': '160ms' }}>{post.excerpt}</p>}
              <div className="rise mt-8 flex flex-wrap items-center justify-between gap-4" style={{ '--d': '220ms' }}>
                <p className="flex items-center gap-3 text-sm">
                  <span className="w-9 h-9 rounded-full bg-surface border border-line flex items-center justify-center font-display font-semibold text-signal" aria-hidden="true">
                    {AUTHOR.name.split(' ').map((n) => n[0]).join('')}
                  </span>
                  <span>
                    <Link href="/about" className="font-medium text-fg hover:text-signal transition-colors">{AUTHOR.name}</Link>
                    <span className="block text-dim">{AUTHOR.role}</span>
                  </span>
                </p>
                {fromMedium && <MediumLink url={post.url} label="Originally published on Medium" />}
              </div>
            </div>

            <div className="rise mt-12 relative aspect-[16/7] rounded-3xl overflow-hidden border border-line bg-deep" style={{ '--d': '280ms' }}>
              <PostCover slug={post.slug} category={post.category} image={post.cover} priority className="absolute inset-0 w-full h-full" />
            </div>
          </div>
        </header>

        {/* ── Body ── */}
        <div className="container-x mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
          <div className="min-w-0 max-w-[44rem]">
            <div className="prose-cyber" dangerouslySetInnerHTML={{ __html: post.html }} />

            <div className="mt-14 pt-8 border-t border-line flex flex-wrap items-center justify-between gap-4">
              {post.tags?.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Tags">
                  {post.tags.map((t) => (<li key={t}><Pill>{t}</Pill></li>))}
                </ul>
              )}
              {fromMedium && <MediumLink url={post.url} label="Clap or comment on Medium" />}
            </div>
          </div>

          {post.headings.length > 1 && (
            <aside className="hidden lg:block">
              <div className="sticky top-28"><Toc headings={post.headings} /></div>
            </aside>
          )}
        </div>
      </article>

      {/* ── Keep reading ── */}
      {related.length > 0 && (
        <section className="section container-x" aria-labelledby="more-h">
          <div className="fade-rule mb-16" />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="more-h" className="font-display text-3xl font-semibold tracking-tight">Keep reading</h2>
            <Link href="/blog" className="inline-flex items-center gap-1.5 min-h-11 text-sm text-dim hover:text-signal transition-colors">
              All research <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r, i) => {
              const external = isExternalPost(r)
              const cls = 'group glass glass-hover h-full rounded-3xl overflow-hidden flex flex-col'
              const inner = (
                <>
                  <div className="relative aspect-[16/8] overflow-hidden">
                    <PostCover slug={r.slug} category={r.category} image={r.thumb} className="absolute inset-0 w-full h-full" />
                  </div>
                  <div className="p-6">
                    <p className="font-mono text-xs text-dim">{[r.source === 'medium' ? 'Medium' : r.category, r.readTime].filter(Boolean).join(' · ')}</p>
                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug group-hover:text-signal transition-colors">{r.title}</h3>
                    <p className="mt-2 text-sm text-dim line-clamp-2">{r.excerpt}</p>
                  </div>
                </>
              )
              return (
                <li key={r.slug} className="reveal" style={{ '--d': `${i * 90}ms` }}>
                  {external
                    ? <a href={postHref(r)} target="_blank" rel="noreferrer" className={cls}>{inner}<span className="sr-only"> (opens on Medium in a new tab)</span></a>
                    : <Link href={postHref(r)} className={cls}>{inner}</Link>}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}

function MediumLink({ url, label }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border border-line font-mono text-xs text-dim hover:text-signal hover:border-signal/40 transition-colors">
      {label} <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}
