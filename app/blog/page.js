import { ArrowUpRight } from 'lucide-react'
import BlogFilter from './blog-filter'
import PageHeader from '@/components/page-header'
import { getPostSummaries } from '@/lib/posts'
import { MEDIUM_PROFILE_URL } from '@/lib/medium'

export const revalidate = 3600 // same as MEDIUM_REVALIDATE; Next.js needs a literal here

export const metadata = {
  title: 'Security Research',
  description: 'Beginner-friendly guides, scam alerts, SOC write-ups and practical security advice, in plain English.',
  alternates: { canonical: '/blog' },
}

export default async function BlogPage() {
  // Local posts and Medium stories. Each carries a lower-cased `search` string for the search box.
  const posts = await getPostSummaries()
  const categories = Array.from(new Set(posts.map((p) => p.category)))

  return (
    <>
      <PageHeader
        kicker="Security research"
        title="Plain-English cybersecurity, weekly."
        intro="Beginner-friendly guides, scam alerts, SOC write-ups and practical security advice. No jargon, no fear-mongering."
      >
        <a
          href={MEDIUM_PROFILE_URL}
          target="_blank"
          rel="noreferrer"
          className="rise mt-6 inline-flex items-center gap-1.5 min-h-11 font-mono text-[13px] text-dim hover:text-signal transition-colors"
          style={{ '--d': '220ms' }}
        >
          Also on Medium <ArrowUpRight className="w-4 h-4" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
        </a>
      </PageHeader>
      <div className="container-x">
        <BlogFilter posts={posts} categories={categories} />
      </div>
    </>
  )
}
