import { createHash } from 'crypto'
import { BlockList, isIP } from 'net'

// Input checks and abuse limits for the public form endpoints (app/api).

export const MAX_BODY_BYTES = 16 * 1024

export class FormError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// ---------------------------------------------------------------- request checks

// Browsers send Origin on every cross-site POST, so a mismatch means another site is
// submitting the form. Requests with no Origin (curl, some older browsers) still face the limits below.
export function assertSameOrigin(req) {
  const origin = req.headers.get('origin')
  if (!origin) return
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host')
  let originHost = null
  try { originHost = new URL(origin).host } catch {}
  if (!originHost || originHost !== host) throw new FormError(403, 'Cross-site requests are not allowed')
}

// Reads at most MAX_BODY_BYTES, whatever Content-Length claims.
async function readLimited(req) {
  if (Number(req.headers.get('content-length')) > MAX_BODY_BYTES) throw new FormError(413, 'Request is too large')
  if (!req.body) return ''
  const chunks = []
  let size = 0
  const reader = req.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      throw new FormError(413, 'Request is too large')
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export async function readForm(req) {
  const type = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  if (type !== 'application/json' && type !== 'application/x-www-form-urlencoded') {
    throw new FormError(415, 'Unsupported content type')
  }
  const text = await readLimited(req)
  if (type === 'application/x-www-form-urlencoded') return Object.fromEntries(new URLSearchParams(text))
  let data = null
  try { data = JSON.parse(text) } catch {}
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new FormError(400, 'Invalid request')
  return data
}

// ---------------------------------------------------------------- field validation

// Only strings get through, so an object such as {"$ne": null} can never reach a MongoDB query.
function text(value, { label, max, required = false, multiline = false }) {
  if (value === undefined || value === null) value = ''
  if (typeof value !== 'string') throw new FormError(400, `${label} must be text`)
  const clean = multiline
    ? value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim()
    : value.replace(/[\s\u0000-\u001F\u007F]+/g, ' ').trim()
  if (required && !clean) throw new FormError(400, `${label} is required`)
  if (clean.length > max) throw new FormError(400, `${label} must be ${max} characters or fewer`)
  return clean
}

const EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/

function emailAddress(value) {
  const email = text(value, { label: 'Email', max: 254, required: true }).toLowerCase()
  if (!EMAIL.test(email)) throw new FormError(400, 'Enter a valid email address')
  return email
}

export const LIMITS = { name: 100, subject: 150, message: 5000 }

export function parseContact(body) {
  return {
    name: text(body.name, { label: 'Name', max: LIMITS.name, required: true }),
    email: emailAddress(body.email),
    subject: text(body.subject, { label: 'Subject', max: LIMITS.subject }),
    message: text(body.message, { label: 'Message', max: LIMITS.message, required: true, multiline: true }),
  }
}

export function parseNewsletter(body) {
  return { email: emailAddress(body.email) }
}

// Hidden field that people never see and simple bots fill in.
export const isBot = (body) => Boolean(body.website)

// ---------------------------------------------------------------- client address

// Published at https://www.cloudflare.com/ips/
const cloudflare = new BlockList()
for (const cidr of [
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18',
  '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17',
  '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32',
  '2a06:98c0::/29', '2c0f:f248::/32',
]) {
  const [net, bits] = cidr.split('/')
  cloudflare.addSubnet(net, Number(bits), net.includes(':') ? 'ipv6' : 'ipv4')
}

// Vercel sets x-forwarded-for to whoever connected to it: a Cloudflare server for securitysecrets.in,
// or the visitor for the *.vercel.app address. CF-Connecting-IP is only believable in the first case;
// otherwise anyone could forge it to dodge the rate limit.
export function clientIp(req) {
  const peer = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim()
  const family = isIP(peer)
  if (!family) return 'unknown'
  if (cloudflare.check(peer, family === 6 ? 'ipv6' : 'ipv4')) {
    const visitor = (req.headers.get('cf-connecting-ip') || '').trim()
    if (isIP(visitor)) return visitor
  }
  return peer
}

// One IPv6 customer usually controls a whole /64, so count that as a single visitor.
function rateKey(ip) {
  if (isIP(ip) !== 6) return ip
  const [head, tail] = ip.split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const full = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right]
  return full.slice(0, 4).map((h) => h.replace(/^0+(?=.)/, '').toLowerCase()).join(':')
}

// ---------------------------------------------------------------- rate limiting

let ttlIndex = null

// Fixed-window counter kept in MongoDB, because serverless instances share no memory.
// Returns true while the caller is within the limit. Records delete themselves after the window.
export async function withinLimit(db, name, who, { max, windowMs }) {
  const hits = db.collection('rate_limits')
  ttlIndex ??= hits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch((err) => {
    ttlIndex = null
    console.error('rate_limits index failed', err)
  })
  await ttlIndex

  const window = Math.floor(Date.now() / windowMs)
  const _id = createHash('sha256').update(`${name}|${rateKey(who)}|${window}`).digest('hex')
  const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowMs) } }
  const options = { upsert: true, returnDocument: 'after' }
  let doc
  try {
    doc = await hits.findOneAndUpdate({ _id }, update, options)
  } catch (err) {
    if (err?.code !== 11000) throw err // two first hits raced; the record exists now
    doc = await hits.findOneAndUpdate({ _id }, update, options)
  }
  return doc.count <= max
}

// ---------------------------------------------------------------- Cloudflare Turnstile

// Off until TURNSTILE_SECRET_KEY is set. Once set, a missing or bad token is always rejected.
export async function assertHuman(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return
  if (typeof token !== 'string' || !token || token.length > 2048) {
    throw new FormError(400, 'Please complete the human check')
  }
  let result
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, ...(isIP(ip) ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    })
    result = await res.json()
  } catch (err) {
    console.error('Turnstile check failed', err)
    throw new FormError(503, 'The human check is unavailable right now')
  }
  if (!result.success) {
    console.warn('Turnstile rejected a submission', result['error-codes'])
    throw new FormError(400, 'The human check failed')
  }
}
