import { cn } from '@/lib/utils'

// Small mono tag. Level variants double as difficulty badges; all pass AA on the dark surfaces.
export function Pill({ children, className, variant = 'default' }) {
  const styles = {
    default: 'border-line text-dim bg-surface/60',
    signal: 'border-signal/40 text-signal bg-signal/5',
    pulse: 'border-pulse/40 text-pulse-soft bg-pulse/10',
    beginner: 'border-safe/40 text-safe bg-safe/5',
    intermediate: 'border-amber/40 text-amber bg-amber/5',
    advanced: 'border-alert/40 text-alert bg-alert/5',
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-xs leading-6 whitespace-nowrap', styles[variant] || styles.default, className)}>
      {children}
    </span>
  )
}
