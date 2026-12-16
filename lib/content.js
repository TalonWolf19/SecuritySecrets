import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeSlug from 'rehype-slug'
import rehypeHighlight from 'rehype-highlight'
import rehypeStringify from 'rehype-stringify'
import GithubSlugger from 'github-slugger'

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')
const PORTFOLIO_DIR = path.join(process.cwd(), 'content', 'portfolio')

function readDir(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((f) => /\.(md|mdx)$/.test(f))
}

function readEntry(dir, filename) {
  const full = path.join(dir, filename)
  // Normalise Windows line endings (git autocrlf) so the line-based parsers below behave the same everywhere.
  const raw = fs.readFileSync(full, 'utf-8').replace(/\r\n?/g, '\n')
  const { data, content } = matter(raw)
  const slug = filename.replace(/\.(md|mdx)$/, '')
  return { slug, frontmatter: data, content }
}

// Marks blockquotes that start with **Tip** / **Warning** / **Note** so CSS can style them as callouts.
function rehypeCallouts() {
  const visit = (node) => {
    if (node.type === 'element' && node.tagName === 'blockquote') {
      const p = node.children.find((c) => c.type === 'element' && c.tagName === 'p')
      const first = p?.children?.[0]
      const label = first?.type === 'element' && first.tagName === 'strong' ? String(first.children?.[0]?.value || '').toLowerCase() : ''
      const kind = label.startsWith('tip') ? 'tip' : label.startsWith('warning') || label.startsWith('caution') ? 'warning' : 'note'
      node.properties = { ...(node.properties || {}), dataKind: kind }
    }
    node.children?.forEach(visit)
  }
  return (tree) => visit(tree)
}

// Wraps each fenced code block in a frame with a language label and a copy button.
// The button starts `hidden` and components/code-copy.jsx reveals it, so it never shows without JS.
export function rehypeCodeFrame() {
  const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children })
  const visit = (node) => {
    if (!node.children) return
    node.children = node.children.map((child) => {
      if (child.type === 'element' && child.tagName === 'pre') {
        const code = child.children.find((c) => c.type === 'element' && c.tagName === 'code')
        const cls = [].concat(code?.properties?.className || [])
        const lang = (cls.find((c) => String(c).startsWith('language-')) || 'language-text').slice(9)
        return el('div', { className: ['code-frame'] }, [
          el('div', { className: ['code-frame__bar'] }, [
            el('span', { className: ['code-frame__lang'] }, [{ type: 'text', value: lang }]),
            el('button', { type: 'button', className: ['code-frame__copy'], dataCopy: '', hidden: true, ariaLabel: `Copy ${lang} code` }, [{ type: 'text', value: 'Copy' }]),
          ]),
          child,
        ])
      }
      visit(child)
      return child
    })
  }
  return (tree) => visit(tree)
}

// Languages highlight.js doesn't ship (SPL, KQL) fall back to plain text instead of erroring.
export async function markdownToHtml(markdown) {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeSlug)
    .use(rehypeHighlight, { detect: false, plainText: ['spl', 'kql', 'kusto', 'text', 'txt'], ignoreMissing: true })
    .use(rehypeCallouts)
    .use(rehypeCodeFrame)
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(markdown || '')
  return String(file)
}

// h2/h3 headings for the table of contents. Ids match rehype-slug's.
export function getHeadings(markdown) {
  const slugger = new GithubSlugger()
  const out = []
  let inCode = false
  for (const line of (markdown || '').split('\n')) {
    if (/^```/.test(line.trim())) { inCode = !inCode; continue }
    if (inCode) continue
    const m = /^(##|###)\s+(.+?)\s*#*\s*$/.exec(line)
    if (!m) continue
    const text = m[2].replace(/[*_`]/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1')
    out.push({ depth: m[1].length, text, id: slugger.slug(text) })
  }
  return out
}

export function estimateReadTime(text) {
  const words = (text || '').trim().split(/\s+/).length
  const minutes = Math.max(1, Math.round(words / 220))
  return `${minutes} min read`
}

const plain = (md) => (md || '').replace(/```[\s\S]*?```/g, '').replace(/[#>*_`]/g, '').replace(/\s+/g, ' ').trim()

export function getAllPosts() {
  const files = readDir(BLOG_DIR)
  const posts = files.map((f) => {
    const { slug, frontmatter, content } = readEntry(BLOG_DIR, f)
    return {
      slug,
      title: frontmatter.title || slug,
      date: frontmatter.date || '',
      updated: frontmatter.updated || frontmatter.date || '',
      category: frontmatter.category || 'General',
      tags: frontmatter.tags || [],
      excerpt: frontmatter.excerpt || plain(content).slice(0, 180),
      featured: !!frontmatter.featured,
      readTime: frontmatter.readTime || estimateReadTime(content),
      gradient: frontmatter.gradient || 'from-blue-500/20 to-violet-500/20',
      // Lower-cased text for client-side search
      search: `${frontmatter.title} ${frontmatter.excerpt} ${(frontmatter.tags || []).join(' ')} ${frontmatter.category} ${plain(content)}`.toLowerCase(),
    }
  })
  return posts.sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function getPostBySlug(slug) {
  const files = readDir(BLOG_DIR)
  const match = files.find((f) => f.replace(/\.(md|mdx)$/, '') === slug)
  if (!match) return null
  const { frontmatter, content } = readEntry(BLOG_DIR, match)
  return {
    slug,
    title: frontmatter.title || slug,
    date: frontmatter.date || '',
    updated: frontmatter.updated || frontmatter.date || '',
    category: frontmatter.category || 'General',
    tags: frontmatter.tags || [],
    excerpt: frontmatter.excerpt || '',
    readTime: frontmatter.readTime || estimateReadTime(content),
    content,
  }
}

// Facts pulled from a case study's own text (nothing is added):
// ATT&CK technique IDs, code blocks (detection logic) and the section outline.
function analyseProject(content) {
  const techniques = Array.from(new Set((content.match(/\bT\d{4}(?:\.\d{3})?\b/g) || [])))
  const tactics = Array.from(new Set((content.match(/\bTA\d{4}\b/g) || [])))
  const code = []
  const re = /```(\w+)?\n([\s\S]*?)```/g
  let m
  while ((m = re.exec(content))) code.push({ lang: (m[1] || 'text').toLowerCase(), code: m[2].replace(/\n$/, '') })
  const named = {}
  // "- T1021.002 — SMB/Windows Admin Shares" style lines give technique names
  for (const line of content.split('\n')) {
    const t = /\b(T\d{4}(?:\.\d{3})?)\b\s*[—–-]\s*(.+)$/.exec(line)
    if (t) named[t[1]] = t[2].trim()
  }
  return { techniques: techniques.map((id) => ({ id, name: named[id] || null })), tactics, code }
}

export function getAllProjects() {
  const files = readDir(PORTFOLIO_DIR)
  const projects = files.map((f) => {
    const { slug, frontmatter, content } = readEntry(PORTFOLIO_DIR, f)
    return {
      slug,
      title: frontmatter.title || slug,
      date: frontmatter.date || '',
      description: frontmatter.description || plain(content).slice(0, 160),
      tags: frontmatter.tags || [],
      link: frontmatter.link || null,
      pdf: frontmatter.pdf || null,
      gradient: frontmatter.gradient || 'from-blue-500/25 to-violet-500/25',
      featured: !!frontmatter.featured,
      ...analyseProject(content),
    }
  })
  return projects.sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function getProjectBySlug(slug) {
  const files = readDir(PORTFOLIO_DIR)
  const match = files.find((f) => f.replace(/\.(md|mdx)$/, '') === slug)
  if (!match) return null
  const { frontmatter, content } = readEntry(PORTFOLIO_DIR, match)
  return {
    slug,
    title: frontmatter.title || slug,
    date: frontmatter.date || '',
    description: frontmatter.description || '',
    tags: frontmatter.tags || [],
    link: frontmatter.link || null,
    pdf: frontmatter.pdf || null,
    gradient: frontmatter.gradient || 'from-blue-500/25 to-violet-500/25',
    content,
    ...analyseProject(content),
  }
}

// Splits a case study into its `##` sections so the viewer can show them as steps.
// Any text before the first `##` comes back as a leading section with an empty title.
export function splitSections(markdown) {
  const parts = []
  let current = null
  let intro = ''
  let inCode = false
  for (const line of (markdown || '').split('\n')) {
    if (/^```/.test(line.trim())) inCode = !inCode
    const h = !inCode && /^##\s+(.+?)\s*$/.exec(line)
    if (h) {
      if (current) parts.push(current)
      current = { title: h[1].replace(/[*_`]/g, ''), body: '' }
    } else if (current) current.body += `${line}\n`
    else intro += `${line}\n`
  }
  if (current) parts.push(current)
  if (intro.trim()) parts.unshift({ title: '', body: intro })
  return parts
}
