import BentoCard from '@/components/bento-card'
import { Pill } from '@/components/pill'
import { learningPaths } from '@/content/learning-paths'
import { Compass, Sparkles } from 'lucide-react'

export const metadata = { title: 'Learning Paths — Security Secrets' }

export default function LearningPathsPage() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-20">
      <header className="mb-8 fade-in-up">
        <Pill variant="accent" className="mb-4"><Compass className="w-3 h-3" /> Learning Paths</Pill>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">Structured routes into <span className="gradient-text">cybersecurity.</span></h1>
        <p className="text-slate-400 mt-3 max-w-2xl">Three paths built from real experience — pick one and follow the milestones. No paid course required.</p>
      </header>

      {/* Which path is right for me? */}
      <BentoCard className="mb-8 fade-in-up delay-100" padding="p-7 sm:p-9">
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex w-11 h-11 rounded-xl bg-gradient-to-br from-[#4F8EF7] to-[#9B59F5] items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">Which path is right for me?</h2>
            <p className="text-slate-400 mt-2 leading-relaxed">
              New to cybersecurity? Start with <span className="text-emerald-300 font-medium">Beginner</span>. Want a security career and love puzzles, logs, and alerts? Aim for <span className="text-blue-300 font-medium">SOC Analyst</span>. Curious about hacking, labs, and breaking things legally? Try <span className="text-rose-300 font-medium">Red Team</span>. Honest note — you can switch, combine, and revisit. The paths are a compass, not a cage.
            </p>
          </div>
        </div>
      </BentoCard>

      <div className="grid gap-5 lg:grid-cols-3">
        {learningPaths.map((path, idx) => (
          <div key={path.id} className={`fade-in-up delay-${(idx + 2) * 100}`}>
            <BentoCard className="overflow-hidden" padding="p-0">
              <div className={`relative p-7 bg-gradient-to-br ${path.gradient}`}>
                <div className="absolute inset-0 grid-bg opacity-25" />
                <div className="relative">
                  <div className="text-2xl mb-2">{path.emoji}</div>
                  <h3 className="text-xl font-semibold text-white">{path.title}</h3>
                  <p className="text-sm text-white/80 mt-1">{path.subtitle}</p>
                  <p className="text-sm text-white/60 mt-3 leading-relaxed">{path.tagline}</p>
                </div>
              </div>

              {/* Milestones with vertical glowing line */}
              <div className="relative p-6">
                <div
                  className={`absolute top-6 bottom-6 left-[2.1rem] w-px bg-gradient-to-b ${path.lineColor}`}
                  style={{ boxShadow: `0 0 12px ${path.glowColor}` }}
                />
                <div className="flex flex-col gap-4">
                  {path.milestones.map((m, i) => (
                    <div key={i} className="relative pl-10">
                      <div
                        className={`absolute left-[1.6rem] top-3 w-3 h-3 rounded-full bg-gradient-to-br ${path.lineColor}`}
                        style={{ boxShadow: `0 0 12px ${path.glowColor}` }}
                      />
                      <div className="bento-card p-4 hover:!transform-none hover:translate-y-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h4 className="text-[15px] font-semibold text-white leading-snug">{m.title}</h4>
                          <Pill variant={m.difficulty.toLowerCase()} className="shrink-0 !text-[10px]">{m.difficulty}</Pill>
                        </div>
                        <p className="text-[13px] text-slate-400 leading-relaxed">{m.description}</p>
                        {m.topics?.length > 0 && (
                          <div className="mt-3">
                            <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1.5">Key topics</div>
                            <div className="flex flex-wrap gap-1">
                              {m.topics.map((t) => (<Pill key={t} className="!text-[10px] !px-2 !py-0.5">{t}</Pill>))}
                            </div>
                          </div>
                        )}
                        {m.resources?.length > 0 && (
                          <div className="mt-3">
                            <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1.5">Recommended</div>
                            <ul className="text-[12px] text-slate-300 space-y-0.5">
                              {m.resources.map((r) => (<li key={r} className="flex gap-2"><span className="text-violet-400">→</span>{r}</li>))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </BentoCard>
          </div>
        ))}
      </div>
    </div>
  )
}
