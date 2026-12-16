import { ArrowRight, MapPin } from 'lucide-react'
import { Pill } from '@/components/pill'
import { ButtonLink } from '@/components/button'
import PageHeader from '@/components/page-header'
import SectionHeading from '@/components/section-heading'
import { profile, verifiedOnly } from '@/content/profile'

export const metadata = {
  title: 'About',
  description: `${profile.name}, ${profile.role}: threat hunting, detection engineering and plain-English security writing.`,
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  // Numbers and certifications only appear once marked `verified: true` in content/profile.js.
  const numbers = verifiedOnly(profile.numbers)
  const certs = verifiedOnly(profile.certifications)
  const { domains, skills } = profile.skillMap

  return (
    <>
      <PageHeader kicker="About" title="Practitioner by day. Educator by night.">
        <p className="rise mt-6 label" style={{ '--d': '160ms' }}>{profile.roles.join(' · ')}</p>
      </PageHeader>

      {/* ── Bio ── */}
      <section className="container-x grid gap-12 lg:grid-cols-[1.4fr_1fr]" aria-labelledby="bio-h">
        <div className="reveal">
          <h2 id="bio-h" className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
            Hi, I&apos;m {profile.name.split(' ')[0]}, the analyst behind Security Secrets.
          </h2>
          <div className="mt-6 space-y-5 text-lg text-dim leading-relaxed max-w-[40rem]">
            {profile.intro.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          </div>
          <p className="mt-8 inline-flex items-center gap-2 font-mono text-sm text-dim">
            <MapPin className="w-4 h-4 text-signal" aria-hidden="true" /> {profile.location}
          </p>
        </div>

        <aside className="reveal glass rounded-3xl p-6 sm:p-8 self-start" style={{ '--d': '100ms' }} aria-labelledby="focus-h">
          <h2 id="focus-h" className="label">Current focus</h2>
          <ul className="mt-5 space-y-4">
            {profile.focus.map((f) => (
              <li key={f} className="flex gap-3 text-fg leading-snug">
                <span className="mt-2 w-1.5 h-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
          {numbers.length > 0 && (
            <dl className="mt-8 pt-6 border-t border-line grid grid-cols-2 gap-y-5">
              {numbers.map((n) => (
                <div key={n.label}>
                  <dt className="sr-only">{n.label}</dt>
                  <dd className="font-display text-3xl font-semibold">{n.value}</dd>
                  <dd className="mt-1 text-sm text-dim">{n.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </aside>
      </section>

      {/* ── Specialisations ── */}
      <section className="section container-x" aria-labelledby="spec-h">
        <SectionHeading eyebrow="What I do" title={<span id="spec-h">Many disciplines, one job: catch it early.</span>} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.specializations.map((s, i) => (
            <li key={s.title} className="reveal glass glass-hover rounded-2xl p-6" style={{ '--d': `${(i % 3) * 80}ms` }}>
              <span className="font-mono text-xs text-signal">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-display text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-[15px] text-dim leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Skill map ── */}
      <section className="relative bg-deep border-y border-line overflow-hidden" aria-labelledby="map-h">
        <div className="absolute inset-0 grid-fade opacity-50" aria-hidden="true" />
        <div className="section container-x relative">
          <SectionHeading
            eyebrow="Skill map"
            title={<span id="map-h">Where each skill earns its keep.</span>}
            intro="Every tool and practice mapped to the stage of defence it supports. No made-up proficiency bars."
          />
          <div className="reveal mt-12 overflow-x-auto rounded-2xl border border-line bg-void/70">
            <table className="w-full min-w-[560px] text-left">
              <caption className="sr-only">Skills by defence stage</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-5 py-4 label font-normal">Skill</th>
                  {domains.map((d) => <th key={d} scope="col" className="px-3 py-4 label font-normal text-center">{d}</th>)}
                </tr>
              </thead>
              <tbody>
                {skills.map((s) => (
                  <tr key={s.name} className="border-b border-line/60 last:border-0">
                    <th scope="row" className="px-5 py-3.5 font-normal">
                      <span className="font-display font-semibold text-fg">{s.name}</span>
                      <span className="ml-2 font-mono text-xs text-dim">{s.kind}</span>
                    </th>
                    {domains.map((d) => {
                      const on = s.domains.includes(d)
                      return (
                        <td key={d} className="px-3 py-3.5 text-center">
                          {on
                            ? <span className="inline-block w-3 h-3 rounded-full bg-signal shadow-[0_0_12px_rgba(0,229,255,.6)]"><span className="sr-only">Yes</span></span>
                            : <span className="inline-block w-1.5 h-1.5 rounded-full bg-line"><span className="sr-only">No</span></span>}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Journey + tools ── */}
      <section className="section container-x grid gap-16 lg:grid-cols-2" aria-label="Journey and tools">
        <div>
          <SectionHeading eyebrow="Journey" title="How I got here." />
          <ol className="reveal mt-10 relative border-l border-line ml-1.5">
            {profile.journey.map((j) => (
              <li key={j.title} className="relative pl-8 pb-9 last:pb-0">
                <span className="absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-signal bg-void" aria-hidden="true" />
                {j.when && <p className="font-mono text-xs text-signal">{j.when}</p>}
                <h3 className="font-display text-lg font-semibold">{j.title}</h3>
                <p className="mt-1.5 text-dim leading-relaxed">{j.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-12">
          <div>
            <SectionHeading eyebrow="Toolkit" title="Tools I use daily." />
            <ul className="reveal mt-8 flex flex-wrap gap-2">{profile.tools.map((t) => <li key={t}><Pill>{t}</Pill></li>)}</ul>
          </div>

          {certs.length > 0 && (
            <div>
              <p className="label">Certifications</p>
              <ul className="reveal mt-5 grid gap-3 sm:grid-cols-2">
                {certs.map((c) => (
                  <li key={c.name} className="glass rounded-2xl p-5">
                    <p className="font-display font-semibold">{c.name}</p>
                    {c.note && <p className="mt-1 font-mono text-xs text-dim">{c.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="label">Off the clock</p>
            <ul className="reveal mt-5 space-y-2.5 text-dim">
              {profile.funFacts.map((f) => <li key={f} className="flex gap-3"><span className="text-pulse-soft" aria-hidden="true">›</span>{f}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="container-x" aria-labelledby="cta-h">
        <div className="reveal relative overflow-hidden rounded-[2rem] border border-line bg-surface px-6 py-12 sm:px-12 flex flex-wrap items-center justify-between gap-6">
          <div className="absolute -top-32 -right-20 w-[380px] h-[380px] rounded-full bg-signal/10 blur-3xl" aria-hidden="true" />
          <h2 id="cta-h" className="relative font-display text-2xl sm:text-3xl font-semibold tracking-tight max-w-xl">Want to work together, or have a security question?</h2>
          <ButtonLink href="/contact" className="relative">Get in touch <ArrowRight className="w-4 h-4" aria-hidden="true" /></ButtonLink>
        </div>
      </section>
    </>
  )
}
