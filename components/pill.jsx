import { cn } from '@/lib/utils'

export function Pill({ children, className, variant = 'default' }) {
  const styles = {
    default: 'bg-white/5 border-white/10 text-slate-300',
    glow: 'glow-pill text-slate-100',
    beginner: 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300',
    intermediate: 'bg-blue-500/10 border-blue-400/30 text-blue-300',
    advanced: 'bg-rose-500/10 border-rose-400/30 text-rose-300',
    accent: 'bg-gradient-to-r from-blue-500/15 to-violet-500/15 border-violet-400/30 text-violet-200',
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-medium tracking-wide', styles[variant] || styles.default, className)}>
      {children}
    </span>
  )
}
