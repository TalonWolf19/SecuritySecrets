import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getAllProjects, getProjectBySlug, markdownToHtml } from '@/lib/content'
import { Pill } from '@/components/pill'
import BentoCard from '@/components/bento-card'
import { ArrowLeft, ExternalLink, FileDown } from 'lucide-react'

export async function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }) {
  const p = getProjectBySlug(params.slug)
  if (!p) return {}
  return { title: `${p.title} — Portfolio`, description: p.description }
}

export default async function ProjectPage({ params }) {
  const project = getProjectBySlug(params.slug)
  if (!project) return notFound()
  const html = await markdownToHtml(project.content)

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-20">
      <Link href="/portfolio" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-8 fade-in-up">
        <ArrowLeft className="w-4 h-4" /> Back to portfolio
      </Link>

      <div className="fade-in-up delay-100">
        <BentoCard className="overflow-hidden" padding="p-0">
          <div className={`relative h-48 bg-gradient-to-br ${project.gradient}`}>
            <div className="absolute inset-0 grid-bg opacity-30" />
          </div>
          <div className="p-7 sm:p-10">
            <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">{project.title}</h1>
            <p className="text-slate-400 mt-3">{project.description}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.tags?.map((t) => (<Pill key={t} variant="glow">{t}</Pill>))}
            </div>
            {(project.link || project.pdf) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.link && (
                  <a href={project.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:border-violet-400/40 text-sm text-white transition">
                    <ExternalLink className="w-3.5 h-3.5" /> Reference link
                  </a>
                )}
                {project.pdf && (
                  <a href={project.pdf} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#4F8EF7] to-[#9B59F5] text-sm text-white transition hover:-translate-y-0.5">
                    <FileDown className="w-3.5 h-3.5" /> Download PDF
                  </a>
                )}
              </div>
            )}
          </div>
        </BentoCard>

        <BentoCard className="mt-5" padding="p-7 sm:p-10">
          <div className="prose-security max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
        </BentoCard>
      </div>
    </div>
  )
}
