import { cn } from '@/lib/utils'

// Eyebrow + title + intro. `as` lets a page choose h1 for its own header.
export default function SectionHeading({ eyebrow, title, intro, as: Tag = 'h2', align = 'left', className, children }) {
  return (
    <div className={cn('reveal max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className={cn('label flex items-center gap-2 mb-4', align === 'center' && 'justify-center')}>
          <span className="h-px w-6 bg-signal" aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <Tag className={cn('font-display font-semibold tracking-tight text-fg', Tag === 'h1' ? 'text-4xl sm:text-6xl leading-[1.02]' : 'text-3xl sm:text-5xl leading-[1.05]')}>
        {title}
      </Tag>
      {intro && <p className="mt-5 text-lg text-dim leading-relaxed">{intro}</p>}
      {children}
    </div>
  )
}
