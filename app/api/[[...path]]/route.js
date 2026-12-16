import { randomUUID } from 'crypto'
import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { sendContactEmail } from '@/lib/email'
import {
  FormError, assertHuman, assertSameOrigin, clientIp, isBot, parseContact, parseNewsletter, readForm, withinLimit,
} from '@/lib/form-security'

const HOUR = 60 * 60 * 1000
const PER_VISITOR = { contact: { max: 5, windowMs: HOUR }, newsletter: { max: 10, windowMs: HOUR } }
// Caps notification emails across all visitors, so a flood can't use up the Resend quota.
const ALL_EMAILS = { max: 50, windowMs: 24 * HOUR }

let connection = null
async function getDb() {
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL is not set')
  connection ??= new MongoClient(process.env.MONGO_URL, { serverSelectionTimeoutMS: 8000 }).connect()
  try {
    return (await connection).db(process.env.DB_NAME || 'security_secrets')
  } catch (err) {
    connection = null // try again on the next request
    throw err
  }
}

const json = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

const endpoint = (req) => new URL(req.url).pathname.replace(/^\/api\/?/, '').replace(/\/$/, '')

async function assertWithinLimit(db, name, ip) {
  if (!(await withinLimit(db, name, ip, PER_VISITOR[name]))) {
    throw new FormError(429, 'Too many requests. Please try again in an hour.')
  }
}

async function contact(req) {
  const body = await readForm(req)
  if (isBot(body)) return json({ ok: true })
  const message = parseContact(body)
  const ip = clientIp(req)
  await assertHuman(body.turnstileToken, ip)

  const db = await getDb()
  await assertWithinLimit(db, 'contact', ip)
  const messages = db.collection('contact_messages')
  const id = randomUUID()
  await messages.insertOne({ id, ...message, createdAt: new Date().toISOString() })

  // The message is saved, so an email problem is logged rather than shown to the visitor.
  try {
    if (!(await withinLimit(db, 'contact-email', 'everyone', ALL_EMAILS))) throw new Error('Daily email cap reached')
    await sendContactEmail(message)
  } catch (err) {
    console.error('Contact email failed', id, err)
    await messages
      .updateOne({ id }, { $set: { email_sent: false, email_error: String(err?.message || err) } })
      .catch((e) => console.error('Could not record the email failure', id, e))
  }
  return json({ ok: true })
}

async function newsletter(req) {
  const body = await readForm(req)
  if (!isBot(body)) {
    const { email } = parseNewsletter(body)
    const db = await getDb()
    await assertWithinLimit(db, 'newsletter', clientIp(req))
    await db.collection('newsletter').updateOne(
      { email },
      { $setOnInsert: { id: randomUUID(), createdAt: new Date().toISOString() } },
      { upsert: true }
    )
  }
  // Plain form posts (no JavaScript) go back to the home page.
  if ((req.headers.get('accept') || '').includes('text/html')) {
    return new NextResponse(null, { status: 303, headers: { Location: '/?subscribed=1' } })
  }
  return json({ ok: true })
}

const POST_ROUTES = new Map([['contact', contact], ['newsletter', newsletter]])

export async function GET(req) {
  const path = endpoint(req)
  if (path === '' || path === 'health') return json({ ok: true })
  return json({ error: 'Not found' }, 404)
}

export async function POST(req) {
  const handler = POST_ROUTES.get(endpoint(req))
  if (!handler) return json({ error: 'Not found' }, 404)
  try {
    assertSameOrigin(req)
    return await handler(req)
  } catch (err) {
    if (err instanceof FormError) return json({ error: err.message }, err.status)
    console.error('API error', err)
    return json({ error: 'Something went wrong' }, 500)
  }
}
