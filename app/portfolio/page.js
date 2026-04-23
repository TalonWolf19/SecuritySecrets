import BentoCard from '@/components/bento-card'
import { Pill } from '@/components/pill'
import { getAllProjects } from '@/lib/content'
import { ArrowUpRight, FolderGit2 } from 'lucide-react'

export const metadata = { title: 'Portfolio — Security Secrets' }

export default function PortfolioPage() {
  const projects = getAllProjects()

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-20">
      <header className="mb-10 fade-in-up">
        <Pill variant="accent" className="mb-4"><FolderGit2 className="w-3 h-3" /> Portfolio</Pill>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">My work, <span className="gradient-text">in the field.</span></h1>
        <p className="text-slate-400 mt-3 max-w-2xl">Threat hunts, detection engineering, incident analysis, and SOC tooling — real work from the trenches of security operations.</p>
      </header>

      <div className="grid grid-cols-12 auto-rows-[minmax(200px,auto)] gap-4">
        {projects.map((p, i) => {
          const isFeatured = p.featured && i === 0
          const size = isFeatured
            ? 'col-span-12 lg:col-span-8 lg:row-span-2'
            : 'col-span-12 sm:col-span-6 lg:col-span-4'
          return (
            <BentoCard key={p.slug} href={`/portfolio/${p.slug}`} className={`${size} fade-in-up delay-${Math.min(i, 5) * 100}`}>
              <div className={`absolute inset-x-0 top-0 h-40 bg-gradient-to-br ${p.gradient} opacity-80`} />
              <div className={`absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/70 to-transparent`} />
              <div className="relative h-full flex flex-col">
                <div className="flex justify-end"><ArrowUpRight className="w-4 h-4 text-white/60" /></div>
                <div className="mt-auto">
                  <h3 className={`font-semibold text-white leading-tight ${isFeatured ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>{p.title}</h3>
                  <p className={`text-slate-400 mt-3 leading-relaxed ${isFeatured ? 'text-base line-clamp-4' : 'text-sm line-clamp-3'}`}>{p.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.tags?.slice(0, isFeatured ? 6 : 3).map((t) => (
                      <Pill key={t} variant="glow">{t}</Pill>
                    ))}
                  </div>
                </div>
              </div>
            </BentoCard>
          )
        })}
      </div>
    </div>
  )
}
