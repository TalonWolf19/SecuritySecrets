import { getAllPosts } from '@/lib/content'

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://securitysecrets.in'

// XML escape helper — keep RSS valid even if titles/excerpts contain &, <, >, ", '.
function xmlEscape(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function rfc822(date) {
  const d = date ? new Date(date) : new Date()
  return d.toUTCString()
}

// Built once per deployment; the content files aren't available at request time.
export const dynamic = 'force-static'

export async function GET() {
  const posts = getAllPosts()
  const buildDate = posts[0]?.date ? rfc822(posts[0].date) : rfc822(new Date())

  const items = posts
    .map((post) => {
      const link = `${SITE_URL}/blog/${post.slug}`
      const categories = [post.category, ...(post.tags || [])]
        .filter(Boolean)
        .map((c) => `      <category>${xmlEscape(c)}</category>`)
        .join('\n')
      return `    <item>
      <title>${xmlEscape(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(post.date)}</pubDate>
      <description>${xmlEscape(post.excerpt)}</description>
${categories}
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Security Secrets</title>
    <link>${SITE_URL}</link>
    <description>Decoding Cyber Threats. Simplifying Security. Beginner-friendly cybersecurity, SOC insights, and structured learning paths.</description>
    <language>en-us</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  })
}
