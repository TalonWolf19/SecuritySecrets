'use client'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { X, Check, ArrowRight, ArrowLeft, ExternalLink, Wrench, FlaskConical, Award, BookOpen, FolderGit2, RotateCcw } from 'lucide-react'

const STORE = 'ss-roadmap-progress-v1'
const levelStyle = {
  Beginner: { dot: '#22C55E', text: 'text-safe' },
  Intermediate: { dot: '#FBBF24', text: 'text-amber' },
  Advanced: { dot: '#FB7185', text: 'text-alert' },
}

function useProgress() {
  const [done, setDone] = useState({})
  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(STORE) || '{}') || {}) } catch {}
  }, [])
  const save = (next) => {
    setDone(next)
    try { localStorage.setItem(STORE, JSON.stringify(next)) } catch {}
  }
  const toggle = (key) => save({ ...done, [key]: !done[key] })
  const reset = (pathId) => save(Object.fromEntries(Object.entries(done).filter(([k]) => !k.startsWith(`${pathId}/`))))
  return { done, toggle, reset }
}

export default function Roadmap({ paths, posts, projects }) {
  const [activeId, setActiveId] = useState(paths[0].id)
  const [openId, setOpenId] = useState(null)
  const { done, toggle, reset } = useProgress()
  const tabRefs = useRef({})
  const nodeRefs = useRef({})

  // Hash routing: /learning-paths#soc-analyst opens that path.
  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(window.location.hash.slice(1))
      if (paths.some((p) => p.id === h)) { setActiveId(h); setOpenId(null) }
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [paths])

  const select = (id) => {
    setActiveId(id)
    setOpenId(null)
    history.replaceState(null, '', `#${id}`)
  }

  const onTabKey = (e, i) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? paths.length - 1 : (i + dir + paths.length) % paths.length
    select(paths[next].id)
    tabRefs.current[paths[next].id]?.focus()
  }

  const path = paths.find((p) => p.id === activeId)
  const pct = (p) => Math.round((p.nodes.filter((n) => done[`${p.id}/${n.id}`]).length / p.nodes.length) * 100)
  const openNode = path.nodes.find((n) => n.id === openId) || null

  const closePanel = useCallback(() => {
    const id = openId
    setOpenId(null)
    requestAnimationFrame(() => nodeRefs.current[id]?.focus())
  }, [openId])

  return (
    <div>
      {/* Path selector */}
      <div role="tablist" aria-label="Career paths" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {paths.map((p, i) => {
          const active = p.id === activeId
          const progress = pct(p)
          return (
            <button
              key={p.id}
              ref={(el) => (tabRefs.current[p.id] = el)}
              role="tab"
              id={`tab-${p.id}`}
              aria-selected={active}
              aria-controls={`panel-${p.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => select(p.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`group relative text-left rounded-2xl p-5 border transition-all duration-300 ${active ? 'bg-surface border-transparent' : 'glass hover:border-line'}`}
              style={active ? { boxShadow: `inset 0 0 0 1px ${p.accent}66, 0 20px 50px -30px ${p.accent}` } : undefined}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-dim">{String(i + 1).padStart(2, '0')} · {p.nodes.length} topics</span>
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.accent }} aria-hidden="true" />
              </span>
              <span className="mt-3 block font-display text-lg font-semibold leading-snug">{p.title}</span>
              <span className="mt-4 flex items-center gap-3">
                <span className="relative h-1 flex-1 rounded-full bg-line overflow-hidden" aria-hidden="true">
                  <span className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700" style={{ width: `${progress}%`, background: p.accent }} />
                </span>
                <span className="font-mono text-xs text-dim">{progress}%</span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Active tree */}
      <section id={`panel-${path.id}`} role="tabpanel" aria-labelledby={`tab-${path.id}`} className="mt-10" tabIndex={-1}>
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">{path.title}</h2>
            <p className="mt-3 text-dim max-w-2xl">{path.tagline}</p>
            <p className="mt-2 text-fg/90 max-w-2xl"><span className="text-dim">Outcome: </span>{path.outcome}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-dim">
            {Object.entries(levelStyle).map(([k, v]) => (
              <span key={k} className="inline-flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: v.dot }} aria-hidden="true" />{k}</span>
            ))}
            <span className="inline-flex items-center gap-2"><Check className="w-4 h-4 text-signal" aria-hidden="true" />Completed</span>
          </div>
        </div>

        <Tree
          key={path.id}
          path={path}
          done={done}
          openId={openId}
          onOpen={setOpenId}
          nodeRefs={nodeRefs}
        />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-dim">
          <p>Progress is saved in this browser only. Select a topic to see resources and mark it complete.</p>
          {pct(path) > 0 && (
            <button onClick={() => reset(path.id)} className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-full hover:text-fg transition-colors">
              <RotateCcw className="w-4 h-4" aria-hidden="true" /> Reset this path
            </button>
          )}
        </div>
      </section>

      {openNode && (
        <DetailPanel
          path={path}
          node={openNode}
          done={!!done[`${path.id}/${openNode.id}`]}
          onToggle={() => toggle(`${path.id}/${openNode.id}`)}
          onClose={closePanel}
          onGo={(id) => setOpenId(id)}
          posts={posts}
          projects={projects}
        />
      )}
    </div>
  )
}

function Tree({ path, done, openId, onOpen, nodeRefs }) {
  const wrap = useRef(null)
  const [edges, setEdges] = useState([])
  const tiers = useMemo(() => {
    const t = []
    path.nodes.forEach((n) => { (t[n.tier] ||= []).push(n) })
    return t
  }, [path])

  // Layout offsets (not getBoundingClientRect) so entrance transforms don't skew the lines.
  const pos = (el) => {
    let x = 0, y = 0, cur = el
    while (cur && cur !== wrap.current) { x += cur.offsetLeft; y += cur.offsetTop; cur = cur.offsetParent }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight }
  }

  const measure = useCallback(() => {
    if (!wrap.current) return
    const out = []
    for (const n of path.nodes) {
      for (const r of n.requires) {
        const ea = nodeRefs.current[r], eb = nodeRefs.current[n.id]
        if (!ea || !eb) continue
        const a = pos(ea), b = pos(eb)
        const x1 = a.x + a.w / 2, y1 = a.y + a.h
        const x2 = b.x + b.w / 2, y2 = b.y
        const my = (y1 + y2) / 2
        out.push({ id: `${r}-${n.id}`, d: `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`, lit: done[`${path.id}/${r}`] && done[`${path.id}/${n.id}`] })
      }
    }
    setEdges(out)
  }, [path, done, nodeRefs])

  useLayoutEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (wrap.current) ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [measure])

  return (
    <div ref={wrap} className="relative rounded-3xl border border-line bg-deep/70 px-4 py-10 sm:px-10 overflow-hidden">
      <div className="absolute inset-0 grid-fade pointer-events-none" aria-hidden="true" />
      <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
        {edges.map((e, i) => (
          <g key={e.id}>
            <path d={e.d} fill="none" stroke={e.lit ? path.accent : '#2A3A55'} strokeWidth={e.lit ? 2 : 1.5} pathLength="1"
              className="roadmap-edge" style={{ '--d': `${200 + i * 90}ms` }} />
            {!e.lit && <path d={e.d} fill="none" stroke={path.accent} strokeOpacity="0.55" strokeWidth="1.5" className="flow" />}
          </g>
        ))}
      </svg>

      <ol className="relative flex flex-col gap-12 sm:gap-14" aria-label={`${path.title} topics, in suggested order`}>
        {tiers.map((row, ti) => (
          <li key={ti}>
            <ul className="flex flex-wrap justify-center gap-3 sm:gap-6">
              {row.map((n, ni) => {
                const isDone = !!done[`${path.id}/${n.id}`]
                const lv = levelStyle[n.level]
                const active = openId === n.id
                return (
                  <li key={n.id} className="rise" style={{ '--d': `${ti * 120 + ni * 60}ms` }}>
                    <button
                      ref={(el) => (nodeRefs.current[n.id] = el)}
                      onClick={() => onOpen(n.id)}
                      aria-haspopup="dialog"
                      aria-label={`${n.title}, ${n.level}${isDone ? ', completed' : ''}. Open details`}
                      className={`group relative w-[150px] sm:w-[200px] min-h-[92px] text-left rounded-2xl px-4 py-3.5 border transition-all duration-300 bg-surface/90 backdrop-blur hover:-translate-y-0.5 ${active ? 'border-transparent' : 'border-line hover:border-[color:var(--acc)]'}`}
                      style={{ '--acc': `${path.accent}99`, boxShadow: active || isDone ? `inset 0 0 0 1px ${path.accent}, 0 10px 40px -18px ${path.accent}` : undefined }}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${lv.text}`}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: lv.dot }} aria-hidden="true" />{n.level}
                        </span>
                        {isDone && (
                          <span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: path.accent }} aria-hidden="true">
                            <Check className="w-3 h-3 text-void" strokeWidth={3} />
                          </span>
                        )}
                      </span>
                      <span className="mt-2 block font-display text-[15px] sm:text-base font-medium leading-snug text-fg">{n.title}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  )
}

function DetailPanel({ path, node, done, onToggle, onClose, onGo, posts, projects }) {
  const panel = useRef(null)
  const closeBtn = useRef(null)
  const idx = path.nodes.findIndex((n) => n.id === node.id)
  const prev = path.nodes[idx - 1]
  const next = path.nodes[idx + 1]
  const unlocks = path.nodes.filter((n) => n.requires.includes(node.id))
  const requires = node.requires.map((id) => path.nodes.find((n) => n.id === id)).filter(Boolean)
  const relPosts = (node.posts || []).map((s) => posts[s]).filter(Boolean)
  const relProjects = (node.projects || []).map((s) => projects[s]).filter(Boolean)
  const lv = levelStyle[node.level]

  useEffect(() => { closeBtn.current?.focus() }, [node.id])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose() }
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll('a[href], button:not([disabled])')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prevOverflow }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-void/70 backdrop-blur-sm panel-fade" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-title"
        className="panel-slide absolute right-0 top-0 h-full w-full sm:w-[min(560px,92vw)] overflow-y-auto overscroll-contain bg-deep border-l border-line shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-6 py-3 bg-deep/90 backdrop-blur border-b border-line">
          <span className="font-mono text-xs text-dim truncate">{path.title} · {idx + 1} of {path.nodes.length}</span>
          <button ref={closeBtn} onClick={onClose} aria-label="Close details" className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-dim hover:text-fg hover:bg-surface transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-8">
          <span className={`inline-flex items-center gap-2 font-mono text-xs ${lv.text}`}>
            <span className="w-2 h-2 rounded-full" style={{ background: lv.dot }} aria-hidden="true" />{node.level}
          </span>
          <h2 id="node-title" className="mt-3 font-display text-3xl font-semibold tracking-tight">{node.title}</h2>
          <p className="mt-4 text-lg text-fg/85 leading-relaxed">{node.summary}</p>

          <button
            onClick={onToggle}
            aria-pressed={done}
            className={`mt-6 inline-flex items-center gap-2 min-h-12 px-5 rounded-full text-[15px] font-medium border transition-colors ${done ? 'border-transparent text-void' : 'border-line text-fg hover:border-signal/60'}`}
            style={done ? { background: path.accent } : undefined}
          >
            <Check className="w-4 h-4" aria-hidden="true" /> {done ? 'Completed' : 'Mark as complete'}
          </button>

          <Block title="What you will learn">
            <ul className="space-y-2">
              {node.topics.map((t) => (
                <li key={t} className="flex gap-3 text-fg/90"><span className="mt-2.5 w-1 h-1 rounded-full shrink-0" style={{ background: path.accent }} aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </Block>

          {node.exercises?.length > 0 && (
            <Block title="Practical exercises" icon={FlaskConical}>
              <ol className="space-y-3">
                {node.exercises.map((x, i) => (
                  <li key={i} className="flex gap-3 rounded-xl bg-surface/70 border border-line p-4 text-fg/90">
                    <span className="font-mono text-xs text-dim pt-1">{String(i + 1).padStart(2, '0')}</span><span>{x}</span>
                  </li>
                ))}
              </ol>
            </Block>
          )}

          {node.tools?.length > 0 && (
            <Block title="Recommended tools" icon={Wrench}>
              <ul className="flex flex-wrap gap-2">{node.tools.map((t) => <li key={t} className="px-3 py-1.5 rounded-full border border-line bg-surface/60 text-sm">{t}</li>)}</ul>
            </Block>
          )}

          {node.certs?.length > 0 && (
            <Block title="Relevant certifications" icon={Award}>
              <ul className="flex flex-wrap gap-2">{node.certs.map((c) => <li key={c} className="px-3 py-1.5 rounded-full border border-pulse/40 bg-pulse/10 text-sm text-pulse-soft">{c}</li>)}</ul>
            </Block>
          )}

          {node.resources?.length > 0 && (
            <Block title="Resources" icon={BookOpen}>
              <ul className="space-y-1">
                {node.resources.map((r) => (
                  <li key={r.label}>
                    {r.href ? (
                      <a href={r.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 min-h-10 text-signal hover:underline underline-offset-4">
                        {r.label} <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : <span className="inline-flex min-h-10 items-center text-fg/90">{r.label}</span>}
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {(relPosts.length > 0 || relProjects.length > 0) && (
            <Block title="From Security Secrets" icon={FolderGit2}>
              <ul className="space-y-2">
                {relPosts.map((p) => (
                  <li key={p.slug}><Link href={`/blog/${p.slug}`} className="group flex items-center justify-between gap-3 rounded-xl border border-line p-4 hover:border-signal/50 transition-colors">
                    <span><span className="block font-mono text-[11px] text-dim">Article</span><span className="text-fg">{p.title}</span></span>
                    <ArrowRight className="w-4 h-4 text-dim group-hover:text-signal shrink-0" aria-hidden="true" />
                  </Link></li>
                ))}
                {relProjects.map((p) => (
                  <li key={p.slug}><Link href={`/portfolio/${p.slug}`} className="group flex items-center justify-between gap-3 rounded-xl border border-line p-4 hover:border-signal/50 transition-colors">
                    <span><span className="block font-mono text-[11px] text-dim">Case study</span><span className="text-fg">{p.title}</span></span>
                    <ArrowRight className="w-4 h-4 text-dim group-hover:text-signal shrink-0" aria-hidden="true" />
                  </Link></li>
                ))}
              </ul>
            </Block>
          )}

          {(requires.length > 0 || unlocks.length > 0) && (
            <Block title="Where it fits">
              <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                {requires.length > 0 && (
                  <div><dt className="text-dim mb-2">Builds on</dt><dd className="flex flex-wrap gap-2">{requires.map((r) => <button key={r.id} onClick={() => onGo(r.id)} className="min-h-10 px-3 rounded-full border border-line hover:border-signal/50 transition-colors">{r.title}</button>)}</dd></div>
                )}
                {unlocks.length > 0 && (
                  <div><dt className="text-dim mb-2">Unlocks</dt><dd className="flex flex-wrap gap-2">{unlocks.map((r) => <button key={r.id} onClick={() => onGo(r.id)} className="min-h-10 px-3 rounded-full border border-line hover:border-signal/50 transition-colors">{r.title}</button>)}</dd></div>
                )}
              </dl>
            </Block>
          )}

          <div className="mt-10 pt-6 border-t border-line flex items-center justify-between gap-3">
            {prev ? <button onClick={() => onGo(prev.id)} className="inline-flex items-center gap-2 min-h-11 text-dim hover:text-fg"><ArrowLeft className="w-4 h-4" aria-hidden="true" />{prev.title}</button> : <span />}
            {next && <button onClick={() => onGo(next.id)} className="inline-flex items-center gap-2 min-h-11 text-right text-dim hover:text-fg">{next.title}<ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
          </div>
        </div>
      </div>
    </div>
  )
}

function Block({ title, icon: Icon, children }) {
  return (
    <section className="mt-9">
      <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-dim mb-4">
        {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}{title}
      </h3>
      {children}
    </section>
  )
}
