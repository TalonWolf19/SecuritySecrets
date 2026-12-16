import './globals.css'
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google'
import SiteNav from '@/components/site-nav'
import SiteFooter from '@/components/site-footer'
import RevealObserver from '@/components/reveal-observer'
import JsonLd from '@/components/json-ld'
import { SITE_URL, SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION, AUTHOR, SOCIAL } from '@/lib/site'

const display = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-space-grotesk', display: 'swap' })
const sans = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains-mono', display: 'swap' })

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
  creator: AUTHOR.name,
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  openGraph: {
    title: SITE_NAME,
    description: SITE_TAGLINE,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title: SITE_NAME, description: SITE_TAGLINE },
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }] },
}

export const viewport = { themeColor: '#050816', colorScheme: 'dark' }

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      publisher: { '@id': `${SITE_URL}/#person` },
      inLanguage: 'en',
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: AUTHOR.name,
      jobTitle: AUTHOR.role,
      url: AUTHOR.url,
      sameAs: [SOCIAL.linkedin, SOCIAL.github].filter((u) => u && !/^https:\/\/(www\.)?(linkedin|github)\.com\/?$/.test(u)),
      knowsAbout: ['Security Operations', 'Threat Hunting', 'Detection Engineering', 'Incident Response', 'SIEM', 'Splunk', 'Microsoft Sentinel', 'KQL', 'MITRE ATT&CK'],
    },
  ],
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks that JS is running so scroll reveals can start hidden; without JS everything stays visible. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
        <JsonLd data={siteJsonLd} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-signal focus:text-void focus:px-4 focus:py-2 focus:font-medium">Skip to content</a>
        <SiteNav />
        <main id="main" className="relative">{children}</main>
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  )
}
