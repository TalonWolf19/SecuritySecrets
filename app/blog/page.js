import { getAllPosts } from '@/lib/content'
import BlogFilter from './blog-filter'
import PageHeader from '@/components/page-header'

export const metadata = {
  title: 'Security Research',
  description: 'Beginner-friendly guides, scam alerts and practical security advice, in plain English.',
  alternates: { canonical: '/blog' },
}

export default function BlogPage() {
  // Each post carries a lower-cased `search` string; the client-side search box matches against it.
  const posts = getAllPosts()
  const categories = Array.from(new Set(posts.map((p) => p.category)))

  return (
    <>
      <PageHeader
        kicker="Security research"
        title="Plain-English cybersecurity, weekly."
        intro="Beginner-friendly guides, scam alerts, and practical security advice. No jargon, no fear-mongering."
      />
      <div className="container-x">
        <BlogFilter posts={posts} categories={categories} />
      </div>
    </>
  )
}
