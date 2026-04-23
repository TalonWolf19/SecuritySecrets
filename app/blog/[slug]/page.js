import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getAllPosts, getPostBySlug, markdownToHtml } from '@/lib/content'
import { Pill } from '@/components/pill'
import BentoCard from '@/components/bento-card'
import { ArrowLeft, Clock } from 'lucide-react'

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }) {
  const post = getPostBySlug(params.slug)
  if (!post) return {}
  return { title: `${post.title} — Security Secrets`, description: post.excerpt }
}

export default async function BlogPost({ params }) {
  const post = getPostBySlug(params.slug)
  if (!post) return notFound()
  const html = await markdownToHtml(post.content)
  const related = getAllPosts().filter((p) => p.slug !== post.slug).slice(0, 3)

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-20">
      <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-8 fade-in-up">
        <ArrowLeft className="w-4 h-4" /> Back to blog
      </Link>

      <article className="fade-in-up delay-100">
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <Pill variant="accent">{post.category}</Pill>
          {post.tags?.map((t) => (<Pill key={t}>{t}</Pill>))}
        </div>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-tight">{post.title}</h1>
        <div className="flex items-center gap-3 mt-5 text-sm text-slate-500">
          <span>{formatDate(post.date)}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime}</span>
        </div>

        <BentoCard className="mt-10" padding="p-7 sm:p-10">
          <div className="prose-security max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
        </BentoCard>
      </article>

      {related.length > 0 && (
        <section className="mt-16 fade-in-up delay-200">
          <h2 className="text-xs uppercase tracking-wider text-slate-500 mb-4">Keep reading</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <BentoCard key={r.slug} href={`/blog/${r.slug}`} topGradient>
                <Pill variant="accent" className="mb-3">{r.category}</Pill>
                <h3 className="text-base font-semibold text-white leading-snug">{r.title}</h3>
                <p className="text-sm text-slate-400 mt-2 line-clamp-2">{r.excerpt}</p>
              </BentoCard>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}
