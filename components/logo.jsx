import { cn } from '@/lib/utils'

// Security Secrets logo: shield with a keyhole cutout whose shaft subtly evokes
// an open book (pages flaring outward toward the bottom, spine-V at the top).
// Gradient: electric blue (#4F8EF7) -> violet (#9B59F5) matching the site accent.
export default function Logo({ className, title = 'Security Secrets' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={cn('block', className)}
    >
      <defs>
        <linearGradient id="ss-logo-grad" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4F8EF7" />
          <stop offset="1" stopColor="#9B59F5" />
        </linearGradient>
      </defs>
      <path
        fill="url(#ss-logo-grad)"
        fillRule="evenodd"
        d="M32 6 L54 13.5 L54 33 C54 44.8 45 54.3 32 58.5 C19 54.3 10 44.8 10 33 L10 13.5 Z M32 20.5 A5 5 0 1 0 32.01 20.5 Z M29 28 L31.5 28 L32 29.7 L32.5 28 L35 28 L38 44.5 L26 44.5 Z"
      />
    </svg>
  )
}
