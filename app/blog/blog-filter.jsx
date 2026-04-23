'use client'
import { useState } from 'react'
import Link from 'next/link'
import BentoCard from '@/components/bento-card'
import { Pill } from '@/components/pill'
import { Clock, ArrowUpRight } from 'lucide-react'

export default function BlogFilter({ posts, categories }) {
  const [active, setActive] = useState('All')
  const filtered = active === 'All' ? posts : posts.filter((p) => p.category === active)

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-8 fade-in-up delay-100">
        {['All', ...categories].map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={`px-3.5 py-1.5 rounded-full border text-[12px] font-medium transition-all ${
              active === c
                ? 'bg-gradient-to-r from-[#4F8EF7]/20 to-[#9B59F5]/20 border-violet-400/50 text-white'
                : 'bg-white/5 border-white/10 text-slate-300 hover:border-violet-400/30'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-12 auto-rows-[minmax(180px,auto)] gap-4">
        {filtered.map((p, i) => {
          const isFeatured = p.featured && i === 0 && active === 'All'
          const size = isFeatured
            ? 'col-span-12 lg:col-span-8 lg:row-span-2'
            : 'col-span-12 sm:col-span-6 lg:col-span-4'
          return (
            <BentoCard key={p.slug} href={`/blog/${p.slug}`} className={`${size} fade-in-up delay-${Math.min(i, 5) * 100}`} topGradient>
              <div className={`absolute inset-0 bg-gradient-to-br ${p.gradient} opacity-40 pointer-events-none`} />
              <div className="relative h-full flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <Pill variant="accent">{p.category}</Pill>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                </div>
                <h3 className={`font-semibold text-white leading-snug ${isFeatured ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>{p.title}</h3>
                <p className={`text-slate-400 mt-3 leading-relaxed ${isFeatured ? 'text-base line-clamp-4' : 'text-sm line-clamp-3'}`}>{p.excerpt}</p>
                <div className="mt-auto pt-5 flex items-center gap-3 text-xs text-slate-500">
                  <span>{formatDate(p.date)}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {p.readTime}</span>
                </div>
              </div>
            </BentoCard>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-slate-400 py-16">No posts in this category yet. Check back soon.</div>
      )}
    </>
  )
}

function formatDate(d) {
  if (!d) return ''
  const date = new Date(d)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
