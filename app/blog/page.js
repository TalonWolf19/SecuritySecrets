import BentoCard from '@/components/bento-card'
import { Pill } from '@/components/pill'
import { getAllPosts } from '@/lib/content'
import { Clock, ArrowUpRight } from 'lucide-react'
import BlogFilter from './blog-filter'

export const metadata = { title: 'Blog — Security Secrets' }

export default function BlogPage() {
  const posts = getAllPosts()
  const categories = Array.from(new Set(posts.map((p) => p.category)))

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-20">
      <header className="mb-10 fade-in-up">
        <Pill variant="accent" className="mb-4">Blog</Pill>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">Plain-English cybersecurity, <span className="gradient-text">weekly.</span></h1>
        <p className="text-slate-400 mt-3 max-w-2xl">Beginner-friendly guides, scam alerts, and practical security advice. No jargon, no fear-mongering.</p>
      </header>

      <BlogFilter posts={posts} categories={categories} />
    </div>
  )
}
