'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import PostCover from '@/components/post-cover'
import { Pill } from '@/components/pill'

export default function BlogFilter({ posts, categories }) {
  const [active, setActive] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return posts.filter((p) => (active === 'All' || p.category === active) && (!q || p.search.includes(q)))
  }, [posts, active, query])
  const [lead, ...rest] = filtered

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-10">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {['All', ...categories].map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              aria-pressed={active === c}
              className={`min-h-11 px-4 rounded-full border font-mono text-[13px] transition-colors ${
                active === c ? 'border-signal/60 bg-signal/10 text-signal' : 'border-line text-dim hover:border-signal/40 hover:text-fg'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="relative sm:w-72">
          <span className="sr-only">Search articles</span>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dim pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles"
            className="w-full min-h-11 rounded-full bg-surface/60 border border-line pl-11 pr-4 text-[15px] text-fg placeholder:text-dim/70 focus:outline-none focus-visible:border-signal focus-visible:ring-2 focus-visible:ring-signal/30"
          />
        </label>
      </div>

      <p className="sr-only" role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'article' : 'articles'} shown</p>

      {lead && (
        <PostLink post={lead} className="reveal group glass glass-hover rounded-3xl overflow-hidden grid lg:grid-cols-[1.25fr_1fr]">
          <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[340px] overflow-hidden">
            <PostCover slug={lead.slug} category={lead.category} image={lead.thumb} className="absolute inset-0 w-full h-full transition-transform duration-700 group-hover:scale-[1.03]" />
            {lead.source === 'medium' && <SourceBadge external={isExternal(lead)} />}
          </div>
          <div className="p-7 sm:p-10 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-dim">
              <Pill variant="signal">{lead.category}</Pill>
              <span>{formatDate(lead.date)}</span>
              {lead.readTime && (<><span aria-hidden="true">·</span><span>{lead.readTime}</span></>)}
            </div>
            <h2 className="mt-5 font-display text-3xl sm:text-4xl font-semibold leading-[1.1] group-hover:text-signal transition-colors">{lead.title}</h2>
            <p className="mt-4 text-lg text-dim leading-relaxed">{lead.excerpt}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-signal">
              {isExternal(lead)
                ? <>Read on Medium <ArrowUpRight className="w-4 h-4" aria-hidden="true" /></>
                : <>Read article <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></>}
            </span>
          </div>
        </PostLink>
      )}

      {rest.length > 0 && (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p, i) => (
            <li key={p.slug} className="reveal" style={{ '--d': `${(i % 3) * 90}ms` }}>
              <PostLink post={p} className="group glass glass-hover h-full rounded-3xl overflow-hidden flex flex-col">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <PostCover slug={p.slug} category={p.category} image={p.thumb} className="absolute inset-0 w-full h-full transition-transform duration-700 group-hover:scale-[1.03]" />
                  {p.source === 'medium' && <SourceBadge external={isExternal(p)} />}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="font-mono text-xs text-dim">{[p.source === 'medium' ? p.tags[0] || p.category : p.category, p.readTime].filter(Boolean).join(' · ')}</p>
                  <h3 className="mt-3 font-display text-xl font-semibold leading-snug group-hover:text-signal transition-colors">{p.title}</h3>
                  <p className="mt-3 text-[15px] text-dim leading-relaxed line-clamp-3 flex-1">{p.excerpt}</p>
                  <p className="mt-5 font-mono text-xs text-dim">{formatDate(p.date)}</p>
                </div>
              </PostLink>
            </li>
          ))}
        </ul>
      )}

      {filtered.length === 0 && (
        <div className="glass rounded-3xl py-16 px-6 text-center">
          <p className="font-display text-xl font-semibold">Nothing matches that yet.</p>
          <p className="mt-2 text-dim">Try another category or a different search.</p>
          <button
            onClick={() => { setActive('All'); setQuery('') }}
            className="mt-6 min-h-11 px-5 rounded-full border border-line text-sm hover:border-signal/50 hover:text-signal transition-colors"
          >
            Show all articles
          </button>
        </div>
      )}
    </>
  )
}

const isExternal = (p) => p.source === 'medium' && !p.full

// Members-only Medium stories open on Medium; everything else has a page on this site.
function PostLink({ post, className, children }) {
  if (isExternal(post)) {
    return (
      <a href={post.url} target="_blank" rel="noreferrer" className={className}>
        {children}
        <span className="sr-only"> (opens on Medium in a new tab)</span>
      </a>
    )
  }
  return <Link href={`/blog/${post.slug}`} className={className}>{children}</Link>
}

function SourceBadge({ external }) {
  return (
    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-void/80 backdrop-blur px-2.5 py-1 font-mono text-[11px] text-fg border border-line">
      Medium{external && <ArrowUpRight className="w-3 h-3" aria-hidden="true" />}
    </span>
  )
}

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
