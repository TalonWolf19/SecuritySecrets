import { getAllPosts, getAllProjects } from '@/lib/content'

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://securitysecrets.in'

export default function sitemap() {
  const now = new Date()

  const staticPages = [
    { url: '/', priority: 1.0, changeFrequency: 'weekly' },
    { url: '/blog', priority: 0.9, changeFrequency: 'daily' },
    { url: '/portfolio', priority: 0.8, changeFrequency: 'weekly' },
    { url: '/learning-paths', priority: 0.9, changeFrequency: 'monthly' },
    { url: '/about', priority: 0.6, changeFrequency: 'monthly' },
    { url: '/contact', priority: 0.5, changeFrequency: 'yearly' },
  ].map((p) => ({
    url: `${SITE_URL}${p.url}`,
    lastModified: now,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }))

  const blogPages = getAllPosts().map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.date ? new Date(post.date) : now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const portfolioPages = getAllProjects().map((p) => ({
    url: `${SITE_URL}/portfolio/${p.slug}`,
    lastModified: p.date ? new Date(p.date) : now,
    changeFrequency: 'yearly',
    priority: 0.6,
  }))

  return [...staticPages, ...blogPages, ...portfolioPages]
}
