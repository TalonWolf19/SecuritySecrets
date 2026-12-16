// Single source for site-wide settings used by metadata, structured data and the footer.
export const SITE_URL = (process.env.NEXT_PUBLIC_BASE_URL || 'https://securitysecrets.in').replace(/\/$/, '')
export const SITE_NAME = 'Security Secrets'
export const SITE_TAGLINE = 'Decoding Cyber Threats. Simplifying Security.'
export const SITE_DESCRIPTION =
  'Real-world cybersecurity insights, practical security research, and interactive learning paths by Abhijit Singh, a security operations practitioner.'

export const AUTHOR = {
  name: 'Abhijit Singh',
  role: 'Security Operations Analyst',
  url: `${SITE_URL}/about`,
}

export const SOCIAL = {
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || 'https://linkedin.com',
  github: process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com',
  twitter: process.env.NEXT_PUBLIC_TWITTER_URL || 'https://twitter.com',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@securitysecrets.in',
}

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
