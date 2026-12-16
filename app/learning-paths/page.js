import Roadmap from '@/components/roadmap'
import SectionHeading from '@/components/section-heading'
import JsonLd from '@/components/json-ld'
import { learningPaths, withTiers } from '@/content/learning-paths'
import { getAllPosts, getAllProjects } from '@/lib/content'
import { absoluteUrl } from '@/lib/site'

export const metadata = {
  title: 'Learning Paths',
  description: 'Interactive cybersecurity career roadmaps: Fundamentals, SOC Analyst, Penetration Testing / Red Team and Cloud Security, with exercises, tools and certifications for every step.',
  alternates: { canonical: '/learning-paths' },
}

export default function LearningPathsPage() {
  const paths = learningPaths.map((p) => ({ ...p, nodes: withTiers(p) }))
  const posts = Object.fromEntries(getAllPosts().map((p) => [p.slug, { slug: p.slug, title: p.title }]))
  const projects = Object.fromEntries(getAllProjects().map((p) => [p.slug, { slug: p.slug, title: p.title }]))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Cybersecurity learning paths',
    itemListElement: learningPaths.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.title,
      url: absoluteUrl(`/learning-paths#${p.id}`),
    })),
  }

  return (
    <div className="relative">
      <JsonLd data={jsonLd} />
      <div className="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.14),transparent_60%)] pointer-events-none" aria-hidden="true" />
      <div className="container-x relative pt-14 sm:pt-20">
        <SectionHeading
          as="h1"
          eyebrow="Interactive career roadmaps"
          title="Choose a path. See every step."
          intro="Four routes into cybersecurity, built from real SOC experience. Each topic opens with an explanation, hands-on exercises, the tools people actually use, and the certifications that help. No paid course required."
        />

        <div className="mt-12 reveal" style={{ '--d': '100ms' }}>
          <Roadmap paths={paths} posts={posts} projects={projects} />
        </div>

        {/* Plain outline: readable without JavaScript and by search engines */}
        <section aria-labelledby="outline-h" className="mt-28">
          <h2 id="outline-h" className="font-display text-2xl sm:text-3xl font-semibold">All paths at a glance</h2>
          <p className="mt-2 text-dim">Every topic, in suggested order.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {paths.map((p) => (
              <div key={p.id} className="rounded-2xl border border-line bg-deep/60 p-6">
                <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.accent }} aria-hidden="true" />
                  <a href={`#${p.id}`} className="hover:text-signal">{p.title}</a>
                </h3>
                <ol className="mt-4 grid gap-y-1.5 gap-x-6 sm:grid-cols-2 text-[15px]">
                  {[...p.nodes].sort((a, b) => a.tier - b.tier).map((n, i) => (
                    <li key={n.id} className="flex gap-3"><span className="font-mono text-xs text-dim pt-1 w-5">{i + 1}</span><span className="text-fg/90">{n.title}</span></li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
