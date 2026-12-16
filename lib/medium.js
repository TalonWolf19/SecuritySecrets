import { unified } from 'unified'
import rehypeParse from 'rehype-parse'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'
import { toString } from 'hast-util-to-string'
import { rehypeCodeFrame, estimateReadTime } from '@/lib/content'

// Articles published on Medium, pulled from the public RSS feed and shown alongside the local posts.
// The feed is re-fetched at most once an hour (ISR). If Medium can't be reached, the site simply
// shows the local posts: nothing here may throw.

export const MEDIUM_USERNAME = process.env.MEDIUM_USERNAME || 'as_38773'
export const MEDIUM_PROFILE_URL = `https://medium.com/@${MEDIUM_USERNAME}`
const FEED_URL = `https://medium.com/feed/@${MEDIUM_USERNAME}`
export const MEDIUM_REVALIDATE = 3600

// A story whose feed entry has fewer words than this is a members-only preview: link out instead.
const MIN_FULL_WORDS = 150

// Small words and acronyms for turning Medium tags ("microsoft-defender-xdr") into labels.
const UPPER = new Set(['ai', 'ad', 'xdr', 'edr', 'siem', 'soc', 'mssp', 'crta', 'kql', 'spl', 'api', 'aws', 'gcp', 'mfa', 'ctf', 'osint', 'ioc'])
const tagLabel = (t) => t.split('-').map((w) => (UPPER.has(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ')

const decode = (s = '') =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
const unwrap = (s = '') => {
  const m = s.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/)
  return m ? m[1] : decode(s.trim())
}
const field = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))
  return m ? unwrap(m[1]) : ''
}

// "the-barrier-to-attack-just-fell-5200b309af38" -> "the-barrier-to-attack-just-fell"
function slugFromUrl(url) {
  const last = new URL(url).pathname.split('/').filter(Boolean).pop() || ''
  return last.replace(/-[0-9a-f]{8,16}$/, '')
}

// Medium-specific clean-up, before sanitising: drop the tracking pixel, lift the opening figure out
// as the cover image, and shift Medium's h3/h4 section headings to the site's h2/h3.
function rehypeMedium(meta) {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return
      node.children = node.children.filter((c) => !(c.type === 'element' && c.tagName === 'img' && String(c.properties?.src || '').includes('medium.com/_/stat')))
      for (const c of node.children) {
        if (c.type !== 'element') continue
        if (c.tagName === 'h1' || c.tagName === 'h2' || c.tagName === 'h3') c.tagName = 'h2'
        else if (c.tagName === 'h4') c.tagName = 'h3'
        walk(c)
      }
    }
    walk(tree)
    const first = tree.children.find((c) => c.type === 'element')
    if (first?.tagName === 'figure') {
      const img = first.children.find((c) => c.type === 'element' && c.tagName === 'img')
      const caption = first.children.some((c) => c.type === 'element' && c.tagName === 'figcaption')
      if (img && !caption) {
        meta.cover = String(img.properties.src)
        tree.children.splice(tree.children.indexOf(first), 1)
      }
    }
  }
}

const schema = {
  ...defaultSchema,
  tagNames: [...defaultSchema.tagNames, 'figure', 'figcaption'],
  attributes: { ...defaultSchema.attributes, img: ['src', 'alt', 'title', 'width', 'height'] },
}

// After sanitising: lazy-load images, open links in a new tab, collect h2/h3 for the contents list.
function rehypeFinish(meta) {
  return (tree) => {
    const walk = (node) => {
      for (const c of node.children || []) {
        if (c.type !== 'element') continue
        if (c.tagName === 'img') Object.assign(c.properties, { loading: 'lazy', decoding: 'async' })
        if (c.tagName === 'a' && /^https?:/.test(String(c.properties.href || ''))) Object.assign(c.properties, { target: '_blank', rel: ['noopener', 'noreferrer'] })
        if ((c.tagName === 'h2' || c.tagName === 'h3') && c.properties.id) meta.headings.push({ depth: Number(c.tagName[1]), text: toString(c), id: c.properties.id })
        walk(c)
      }
    }
    walk(tree)
  }
}

async function renderArticle(html) {
  const meta = { cover: null, headings: [] }
  const file = await unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeMedium, meta)
    .use(rehypeSanitize, schema)
    .use(rehypeSlug)
    .use(rehypeFinish, meta)
    .use(rehypeCodeFrame)
    .use(rehypeStringify)
    .process(html)
  return { html: String(file), ...meta }
}

const plain = (html) => decode(html.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()

function excerptFrom(html) {
  const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => plain(m[1])).filter((t) => t.length > 40)
  const text = paras[0] || plain(html)
  return text.length > 180 ? `${text.slice(0, 177).replace(/\s+\S*$/, '')}…` : text
}

async function parseItem(xml) {
  const url = field(xml, 'link').split('?')[0]
  const title = field(xml, 'title')
  if (!url || !title) return null
  const body = field(xml, 'content:encoded')
  const preview = field(xml, 'description')
  const html = body || preview
  const words = plain(html).split(' ').length
  const full = !!body && words >= MIN_FULL_WORDS
  const date = new Date(field(xml, 'pubDate'))
  const updated = new Date(field(xml, 'atom:updated') || date)
  const tags = [...xml.matchAll(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/g)].map((m) => tagLabel(unwrap(m[1])))

  const post = {
    source: 'medium',
    slug: slugFromUrl(url),
    url,
    title,
    date: isNaN(date) ? '' : date.toISOString().slice(0, 10),
    updated: isNaN(updated) ? '' : updated.toISOString().slice(0, 10),
    category: 'Medium',
    tags,
    full,
    readTime: estimateReadTime(plain(html)),
    excerpt: '',
    cover: null,
  }

  if (full) {
    const article = await renderArticle(body)
    // `cover` heads the article page; `thumb` is for cards and falls back to the first image anywhere.
    const firstImg = (article.html.match(/<img[^>]+src="([^"]+)"/) || [])[1] || null
    Object.assign(post, article, { excerpt: excerptFrom(body), thumb: article.cover || firstImg })
  } else {
    // Members-only story: the feed only has a teaser card, so the site links to Medium.
    post.cover = (preview.match(/<img[^>]+src="([^"]+)"/) || [])[1] || null
    post.thumb = post.cover
    post.excerpt = plain((preview.match(/<p class="medium-feed-snippet">([\s\S]*?)<\/p>/) || [])[1] || '') || excerptFrom(preview)
    post.readTime = null
  }
  post.search = `${title} ${post.excerpt} ${tags.join(' ')} medium ${full ? plain(body) : ''}`.toLowerCase()
  return post
}

// All Medium stories in the feed, newest first. Includes `html` and `headings` for full stories.
export async function getMediumPosts() {
  try {
    const res = await fetch(FEED_URL, {
      next: { revalidate: MEDIUM_REVALIDATE },
      headers: { 'User-Agent': 'SecuritySecrets feed reader', Accept: 'application/rss+xml, application/xml' },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) throw new Error(`Medium feed returned ${res.status}`)
    const xml = await res.text()
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1])
    const posts = (await Promise.all(items.map((i) => parseItem(i).catch(() => null)))).filter(Boolean)
    return posts.sort((a, b) => new Date(b.date) - new Date(a.date))
  } catch (err) {
    console.warn(`[medium] feed unavailable, showing local posts only: ${err.message}`)
    return []
  }
}
