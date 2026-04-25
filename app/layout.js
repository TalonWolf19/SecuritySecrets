import './globals.css'
import { Sora } from 'next/font/google'
import SiteNav from '@/components/site-nav'
import SiteFooter from '@/components/site-footer'

const sora = Sora({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
})

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://securitysecrets.in'

export const metadata = {
  title: 'Security Secrets — Decoding Cyber Threats. Simplifying Security.',
  description: 'Cybersecurity blog, portfolio, and learning paths by a practicing Security Operations Analyst. Beginner-friendly security content and SOC insights.',
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: 'Security Secrets',
    description: 'Decoding Cyber Threats. Simplifying Security.',
    url: SITE_URL,
    siteName: 'Security Secrets',
    type: 'website',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${sora.variable}`}>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="alternate" type="application/rss+xml" title="Security Secrets — Blog RSS" href="/rss.xml" />
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
      </head>
      <body className="font-sora bg-[#0A0A0C] text-slate-100 antialiased selection:bg-violet-500/30 selection:text-white">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-violet-600/20 blur-[140px]" />
          <div className="absolute bottom-[-200px] right-[-100px] h-[500px] w-[600px] rounded-full bg-blue-500/15 blur-[140px]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(79,142,247,0.08),transparent_50%)]" />
        </div>
        <SiteNav />
        <main className="relative">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
