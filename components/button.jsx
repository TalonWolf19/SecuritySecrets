import Link from 'next/link'
import { cn } from '@/lib/utils'
import Magnetic from '@/components/magnetic'

const styles = {
  primary: 'bg-signal text-void hover:bg-[#5CEFFF] shadow-[0_0_0_1px_rgba(0,229,255,.4),0_8px_30px_-8px_rgba(0,229,255,.45)]',
  secondary: 'glass text-fg hover:border-pulse/60 hover:bg-pulse/10',
  ghost: 'text-fg border border-line hover:border-signal/50 hover:text-signal',
}

// Link-styled button. `magnetic` adds the pointer pull (desktop only).
export function ButtonLink({ href, children, variant = 'primary', magnetic = false, className, ...rest }) {
  const external = /^https?:/.test(href)
  const cls = cn(
    'group inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-full text-[15px] font-medium transition-colors duration-300',
    styles[variant],
    className
  )
  const el = external
    ? <a href={href} className={cls} target="_blank" rel="noreferrer" {...rest}>{children}</a>
    : <Link href={href} className={cls} {...rest}>{children}</Link>
  return magnetic ? <Magnetic>{el}</Magnetic> : el
}

export function Button({ children, variant = 'primary', className, ...rest }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-full text-[15px] font-medium transition-colors duration-300 disabled:opacity-60 disabled:cursor-not-allowed',
        styles[variant],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
