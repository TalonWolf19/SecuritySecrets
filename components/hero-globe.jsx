'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

// Loads the WebGL globe only when it will help: desktop pointer, wide screen, motion allowed,
// WebGL available, and after the page is idle (so it never competes with the headline for LCP).
const Globe3D = dynamic(() => import('./hero-globe-3d'), { ssr: false })

function canUse3D() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (!window.matchMedia('(min-width: 900px) and (pointer: fine)').matches) return false
  if (navigator.connection?.saveData) return false
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

export default function HeroGlobe() {
  const [use3D, setUse3D] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!canUse3D()) return
    const go = () => setUse3D(true)
    const id = 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 600)
    return () => ('cancelIdleCallback' in window ? cancelIdleCallback(id) : clearTimeout(id))
  }, [])

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Static globe: the fallback, and the placeholder until WebGL is ready */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-0' : 'opacity-100'}`}>
        <StaticGlobe />
      </div>
      {use3D && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <Globe3D onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  )
}

// Lightweight SVG globe (a few KB, no JS work) for phones, reduced motion and no-WebGL.
function StaticGlobe() {
  const nodes = [[120, 160], [255, 95], [330, 210], [200, 290], [95, 260], [290, 320], [175, 120], [355, 140]]
  const arcs = [[0, 1], [1, 2], [2, 5], [3, 4], [6, 2], [4, 6], [7, 5]]
  return (
    <svg viewBox="0 0 440 440" className="w-full h-full">
      <defs>
        <radialGradient id="sg-rim" cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor="#00E5FF" stopOpacity="0" />
          <stop offset="88%" stopColor="#00E5FF" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sg-core" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#0E1A36" />
          <stop offset="100%" stopColor="#060B1C" />
        </radialGradient>
        <clipPath id="sg-clip"><circle cx="220" cy="220" r="170" /></clipPath>
      </defs>
      <circle cx="220" cy="220" r="210" fill="url(#sg-rim)" />
      <circle cx="220" cy="220" r="170" fill="url(#sg-core)" stroke="#1E3A5F" />
      <g clipPath="url(#sg-clip)" fill="none" stroke="#1E3A5F" strokeWidth="1">
        {[30, 70, 110, 150].map((rx) => <ellipse key={rx} cx="220" cy="220" rx={rx} ry="170" />)}
        {[-120, -60, 0, 60, 120].map((dy) => <ellipse key={dy} cx="220" cy={220 + dy} rx={Math.sqrt(170 * 170 - dy * dy)} ry="14" />)}
      </g>
      <g fill="none" strokeWidth="1.2">
        {arcs.map(([a, b], i) => {
          const [x1, y1] = nodes[a], [x2, y2] = nodes[b]
          const mx = (x1 + x2) / 2 + (220 - (x1 + x2) / 2) * -0.25, my = (y1 + y2) / 2 - 40
          return <path key={i} d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} stroke={i % 3 === 0 ? '#8B5CF6' : '#00E5FF'} strokeOpacity="0.45" className="flow" />
        })}
      </g>
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="9" fill={i % 3 === 0 ? '#8B5CF6' : '#00E5FF'} opacity="0.18" />
          <circle cx={x} cy={y} r="2.6" fill={i % 3 === 0 ? '#C4B5FD' : '#A5F3FC'} />
        </g>
      ))}
    </svg>
  )
}
