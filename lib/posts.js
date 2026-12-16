import { getAllPosts } from '@/lib/content'
import { getMediumPosts } from '@/lib/medium'

// Every article on the site: local Markdown posts plus Medium stories, newest first.
// List entries carry no article HTML, so they stay small when passed to client components.
// A Medium story whose slug matches a local post is skipped (the local copy wins).
export async function getPostSummaries() {
  const local = getAllPosts().map((p) => ({ ...p, source: 'local' }))
  const slugs = new Set(local.map((p) => p.slug))
  const medium = (await getMediumPosts())
    .filter((m) => !slugs.has(m.slug))
    // eslint-disable-next-line no-unused-vars
    .map(({ html, headings, ...rest }) => rest)
  return [...local, ...medium].sort((a, b) => new Date(b.date) - new Date(a.date))
}

// A Medium story with its full HTML, or null. Members-only stories have no page here.
export async function getMediumPost(slug) {
  const post = (await getMediumPosts()).find((p) => p.slug === slug && p.full)
  return post || null
}

// Where a card should link: a page on this site, or Medium for members-only stories.
export const postHref = (p) => (p.source === 'medium' && !p.full ? p.url : `/blog/${p.slug}`)
export const isExternalPost = (p) => p.source === 'medium' && !p.full
