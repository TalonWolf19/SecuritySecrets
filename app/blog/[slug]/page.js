import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { getAllPosts, getPostBySlug, getHeadings, markdownToHtml } from '@/lib/content'
import { Pill } from '@/components/pill'
import PostCover from '@/components/post-cover'
import Toc from '@/components/toc'
import CodeCopy from '@/components/code-copy'
import JsonLd from '@/components/json-ld'
import { AUTHOR, SITE_NAME, absoluteUrl } from '@/lib/site'

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }) {
  const post = getPostBySlug(params.slug)
  if (!post) return {}
  const url = `/blog/${post.slug}`
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: post.title, description: post.excerpt, url, publishedTime: post.date, modifiedTime: post.updated, authors: [AUTHOR.name] },
  }
}

export default async function BlogPost({ params }) {
  const post = getPostBySlug(params.slug)
  if (!post) return notFound()
  const html = await markdownToHtml(post.content)
  const headings = getHeadings(post.content)
  const related = getAllPosts().filter((p) => p.slug !== post.slug).slice(0, 3)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated,
    url: absoluteUrl(`/blog/${post.slug}`),
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url },
    publisher: { '@type': 'Person', name: AUTHOR.name },
    keywords: post.tags.join(', '),
    isPartOf: { '@type': 'Blog', name: SITE_NAME },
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
                <Pill variant="signal">{post.category}</Pill>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                {post.readTime && (<><span aria-hidden="true">·</span><span>{post.readTime}</span></>)}
              </div>
              <h1 className="rise mt-6 font-display font-semibold tracking-tight text-4xl sm:text-[56px] leading-[1.04]" style={{ '--d': '80ms' }}>{post.title}</h1>
              {post.excerpt && <p className="rise mt-6 text-lg sm:text-xl text-dim leading-relaxed" style={{ '--d': '160ms' }}>{post.excerpt}</p>}
              <p className="rise mt-8 flex items-center gap-3 text-sm" style={{ '--d': '220ms' }}>
                <span className="w-9 h-9 rounded-full bg-surface border border-line flex items-center justify-center font-display font-semibold text-signal" aria-hidden="true">
                  {AUTHOR.name.split(' ').map((n) => n[0]).join('')}
                </span>
                <span>
                  <Link href="/about" className="font-medium text-fg hover:text-signal transition-colors">{AUTHOR.name}</Link>
                  <span className="block text-dim">{AUTHOR.role}</span>
                </span>
              </p>
            </div>

            <div className="rise mt-12 relative aspect-[16/7] rounded-3xl overflow-hidden border border-line" style={{ '--d': '280ms' }}>
              <PostCover slug={post.slug} category={post.category} className="absolute inset-0 w-full h-full" />
            </div>
          </div>
        </header>

        {/* ── Body ── */}
        <div className="container-x mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
          <div className="min-w-0 max-w-[44rem]">
            <div className="prose-cyber" dangerouslySetInnerHTML={{ __html: html }} />

            {post.tags?.length > 0 && (
              <ul className="mt-14 pt-8 border-t border-line flex flex-wrap gap-2" aria-label="Tags">
                {post.tags.map((t) => (<li key={t}><Pill>{t}</Pill></li>))}
              </ul>
            )}
          </div>

          {headings.length > 1 && (
            <aside className="hidden lg:block">
              <div className="sticky top-28"><Toc headings={headings} /></div>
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
            {related.map((r, i) => (
              <li key={r.slug} className="reveal" style={{ '--d': `${i * 90}ms` }}>
                <Link href={`/blog/${r.slug}`} className="group glass glass-hover h-full rounded-3xl overflow-hidden flex flex-col">
                  <div className="relative aspect-[16/8] overflow-hidden">
                    <PostCover slug={r.slug} category={r.category} className="absolute inset-0 w-full h-full" />
                  </div>
                  <div className="p-6">
                    <p className="font-mono text-xs text-dim">{r.category} · {r.readTime}</p>
                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug group-hover:text-signal transition-colors">{r.title}</h3>
                    <p className="mt-2 text-sm text-dim line-clamp-2">{r.excerpt}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}
