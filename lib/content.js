import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import remarkHtml from 'remark-html'
import remarkGfm from 'remark-gfm'

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')
const PORTFOLIO_DIR = path.join(process.cwd(), 'content', 'portfolio')

function readDir(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((f) => /\.(md|mdx)$/.test(f))
}

function readEntry(dir, filename) {
  const full = path.join(dir, filename)
  const raw = fs.readFileSync(full, 'utf-8')
  const { data, content } = matter(raw)
  const slug = filename.replace(/\.(md|mdx)$/, '')
  return { slug, frontmatter: data, content }
}

export async function markdownToHtml(markdown) {
  const file = await remark().use(remarkGfm).use(remarkHtml, { sanitize: false }).process(markdown || '')
  return String(file)
}

function estimateReadTime(text) {
  const words = (text || '').trim().split(/\s+/).length
  const minutes = Math.max(1, Math.round(words / 220))
  return `${minutes} min read`
}

export function getAllPosts() {
  const files = readDir(BLOG_DIR)
  const posts = files.map((f) => {
    const { slug, frontmatter, content } = readEntry(BLOG_DIR, f)
    return {
      slug,
      title: frontmatter.title || slug,
      date: frontmatter.date || '',
      category: frontmatter.category || 'General',
      tags: frontmatter.tags || [],
      excerpt: frontmatter.excerpt || content.slice(0, 180),
      featured: !!frontmatter.featured,
      readTime: frontmatter.readTime || estimateReadTime(content),
      gradient: frontmatter.gradient || 'from-blue-500/20 to-violet-500/20',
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
    category: frontmatter.category || 'General',
    tags: frontmatter.tags || [],
    excerpt: frontmatter.excerpt || '',
    readTime: frontmatter.readTime || estimateReadTime(content),
    content,
  }
}

export function getAllProjects() {
  const files = readDir(PORTFOLIO_DIR)
  const projects = files.map((f) => {
    const { slug, frontmatter, content } = readEntry(PORTFOLIO_DIR, f)
    return {
      slug,
      title: frontmatter.title || slug,
      date: frontmatter.date || '',
      description: frontmatter.description || content.slice(0, 160),
      tags: frontmatter.tags || [],
      link: frontmatter.link || null,
      pdf: frontmatter.pdf || null,
      gradient: frontmatter.gradient || 'from-blue-500/25 to-violet-500/25',
      featured: !!frontmatter.featured,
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
  }
}
