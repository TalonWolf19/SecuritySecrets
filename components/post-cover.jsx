// Generated cover art for articles (the posts have no images). One line-art scene per category,
// with a background pattern seeded by the slug so every post looks a little different.

function hash(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

const scenes = {
  phishing: (c) => (
    <g fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M330 30 V120 C330 158 290 158 288 132 M288 132 l-10 10 M288 132 l12 6" />
      <rect x="215" y="140" width="190" height="112" rx="6" fill="#0B1120" />
      <path d="M215 140 L310 205 L405 140 M215 252 L285 192 M405 252 L335 192" />
    </g>
  ),
  'password safety': (c) => (
    <g fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <rect x="230" y="120" width="160" height="120" rx="14" fill="#0B1120" />
      <path d="M262 120 V92 a48 48 0 0 1 96 0 V120" />
      <circle cx="310" cy="172" r="12" /><path d="M310 184 V210" />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={250 + i * 24} cy="272" r="5" fill={c} stroke="none" opacity={0.35 + i * 0.1} />)}
    </g>
  ),
  'safe browsing': (c) => (
    <g fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <rect x="170" y="110" width="290" height="54" rx="27" fill="#0B1120" />
      <circle cx="200" cy="137" r="9" /><path d="M222 137 H420" strokeDasharray="6 10" />
      <path d="M262 200 a30 30 0 0 1 0 -42 l18 -18 a30 30 0 0 1 42 42 l-10 10" transform="translate(20 90)" />
      <path d="M318 172 a30 30 0 0 1 0 42 l-18 18 a30 30 0 0 1 -42 -42 l10 -10" transform="translate(20 90)" />
    </g>
  ),
}

const network = (c, seed) => {
  const pts = Array.from({ length: 7 }, (_, i) => [200 + ((seed >> (i * 3)) % 220), 70 + ((seed >> (i * 2 + 5)) % 180)])
  return (
    <g>
      {pts.slice(1).map((p, i) => <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={p[0]} y2={p[1]} stroke={c} strokeOpacity="0.5" strokeWidth="2" />)}
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill={c} />)}
    </g>
  )
}

export default function PostCover({ slug, category = '', className = '', title, image, priority = false }) {
  // Posts with their own artwork (Medium stories) use it; the rest get a generated scene.
  // `priority` is for the cover at the top of an article: load it at once instead of lazily.
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={title || ''}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={`${className} object-cover`}
      />
    )
  }
  const seed = hash(slug)
  const key = category.toLowerCase()
  const accent = key.includes('phish') ? '#00E5FF' : key.includes('password') ? '#A78BFA' : key.includes('brows') ? '#22C55E' : '#00E5FF'
  const scene = scenes[key]
  const ox = seed % 60
  return (
    <svg viewBox="0 0 620 320" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : 'true'} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`pc-g-${seed}`} cx="70%" cy="40%" r="70%">
          <stop offset="0" stopColor={accent} stopOpacity="0.22" />
          <stop offset="1" stopColor="#050816" stopOpacity="0" />
        </radialGradient>
        <pattern id={`pc-p-${seed}`} width="28" height="28" patternUnits="userSpaceOnUse" x={ox}>
          <circle cx="2" cy="2" r="1.2" fill="#94A3B8" opacity="0.18" />
        </pattern>
      </defs>
      <rect width="620" height="320" fill="#0B1120" />
      <rect width="620" height="320" fill={`url(#pc-p-${seed})`} />
      <rect width="620" height="320" fill={`url(#pc-g-${seed})`} />
      {scene ? scene(accent) : network(accent, seed)}
    </svg>
  )
}
