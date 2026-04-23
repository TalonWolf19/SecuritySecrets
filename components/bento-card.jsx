import Link from 'next/link'
import { cn } from '@/lib/utils'

// Split grid placement classes (col-span*, row-span*, fade-in*, delay-*) so they sit on the outer
// grid child while styling classes remain on the inner card.
function splitClasses(cls = '') {
  const gridRe = /^(col-span-|col-start-|col-end-|row-span-|row-start-|row-end-|fade-in|delay-|order-)/
  const outer = []
  const inner = []
  for (const token of cls.split(/\s+/).filter(Boolean)) {
    const bare = token.replace(/^[a-z]+:/, '')
    if (gridRe.test(bare)) outer.push(token)
    else inner.push(token)
  }
  return { outer: outer.join(' '), inner: inner.join(' ') }
}

export default function BentoCard({ href, className, children, padding = 'p-6 sm:p-7', topGradient = false, ...rest }) {
  const { outer, inner } = splitClasses(className)
  const cardInner = (
    <div className={cn('bento-card h-full w-full', topGradient && 'gradient-border-top', padding, inner)} {...rest}>
      {children}
    </div>
  )
  if (href) {
    return (
      <Link href={href} className={cn('block h-full', outer)}>
        {cardInner}
      </Link>
    )
  }
  return <div className={cn('h-full', outer)}>{cardInner}</div>
}
