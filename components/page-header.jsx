import { cn } from '@/lib/utils'

// Top-of-page header shared by the inner pages: eyebrow, display h1, short intro, soft glow behind.
// `glow` picks the tint (violet by default, cyan for the more technical pages).
export default function PageHeader({ kicker, title, intro, children, glow = 'pulse', className }) {
  const tint = glow === 'signal' ? 'rgba(0,229,255,0.10)' : 'rgba(139,92,246,0.14)'
  return (
    <header className={cn('relative', className)}>
      <div
        className="absolute inset-x-0 -top-16 sm:-top-[72px] h-[480px] pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top, ${tint}, transparent 62%)` }}
        aria-hidden="true"
      />
      <div className="container-x relative pt-14 sm:pt-20 pb-12 sm:pb-16">
        <div className="max-w-3xl">
          {kicker && (
            <p className="rise label flex items-center gap-2 mb-4">
              <span className="h-px w-6 bg-signal" aria-hidden="true" />
              {kicker}
            </p>
          )}
          <h1 className="rise font-display font-semibold tracking-tight text-fg text-4xl sm:text-6xl leading-[1.02]" style={{ '--d': '80ms' }}>
            {title}
          </h1>
          {intro && <p className="rise mt-5 text-lg sm:text-xl text-dim leading-relaxed" style={{ '--d': '160ms' }}>{intro}</p>}
          {children}
        </div>
      </div>
    </header>
  )
}
