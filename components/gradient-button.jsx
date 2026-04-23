import Link from 'next/link'
import { cn } from '@/lib/utils'

export function GradientButton({ href, children, className, variant = 'primary', type = 'button', onClick, disabled }) {
  const base = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300'
  const styles = {
    primary: 'bg-gradient-to-r from-[#4F8EF7] to-[#9B59F5] text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 hover:-translate-y-0.5',
    ghost: 'bg-white/5 border border-white/10 text-slate-100 hover:bg-white/10 hover:border-violet-400/40',
  }
  if (href) return <Link href={href} className={cn(base, styles[variant], className)}>{children}</Link>
  return <button type={type} onClick={onClick} disabled={disabled} className={cn(base, styles[variant], disabled && 'opacity-60 cursor-not-allowed', className)}>{children}</button>
}
