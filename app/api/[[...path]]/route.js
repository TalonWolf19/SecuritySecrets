import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { sendContactEmails } from '@/lib/email'

let cachedClient = null
async function getDb() {
  if (!cachedClient) {
    cachedClient = new MongoClient(process.env.MONGO_URL)
    await cachedClient.connect()
  }
  const dbName = process.env.DB_NAME || 'security_secrets'
  return cachedClient.db(dbName)
}

function json(data, status = 200) {
  return NextResponse.json(data, { status })
}

function route(req) {
  const url = new URL(req.url)
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean)
  return parts
}

export async function GET(req) {
  const parts = route(req)
  if (parts.length === 0) return json({ message: 'Security Secrets API — ok', status: 'healthy' })
  if (parts[0] === 'health') return json({ ok: true })
  return json({ error: 'Not found' }, 404)
}

export async function POST(req) {
  const parts = route(req)
  const contentType = req.headers.get('content-type') || ''
  let body = {}
  try {
    if (contentType.includes('application/json')) body = await req.json()
    else if (contentType.includes('form')) {
      const form = await req.formData()
      body = Object.fromEntries(form.entries())
    }
  } catch {}

  try {
    const db = await getDb()

    if (parts[0] === 'contact') {
      const { name, email, subject, message } = body || {}
      if (!name || !email || !message) return json({ error: 'name, email, and message are required' }, 400)
      const doc = {
        id: uuidv4(),
        name, email, subject: subject || '',
        message,
        createdAt: new Date().toISOString(),
      }
      await db.collection('contact_messages').insertOne(doc)

      // Fire off notification + auto-reply via Resend. Non-fatal if email fails —
      // message is already saved in DB, so nothing is lost.
      let email_result = { notified: false, autoReplied: false, errors: [] }
      try {
        email_result = await sendContactEmails({ name, email, subject, message })
      } catch (e) {
        console.error('sendContactEmails threw', e)
        email_result.errors.push(String(e?.message || e))
      }
      if (email_result.errors.length) {
        await db.collection('contact_messages').updateOne(
          { id: doc.id },
          { $set: { email_errors: email_result.errors, email_sent: email_result.notified } }
        )
      }
      return json({ ok: true, id: doc.id, email: email_result })
    }

    if (parts[0] === 'newsletter') {
      const { email } = body || {}
      if (!email) return json({ error: 'email required' }, 400)
      const existing = await db.collection('newsletter').findOne({ email })
      if (!existing) {
        await db.collection('newsletter').insertOne({ id: uuidv4(), email, createdAt: new Date().toISOString() })
      }
      // Respond with JSON OR redirect for non-AJAX form posts
      const accept = req.headers.get('accept') || ''
      if (accept.includes('text/html')) {
        const origin = new URL(req.url).origin
        return NextResponse.redirect(`${origin}/?subscribed=1`, 303)
      }
      return json({ ok: true })
    }

    return json({ error: 'Not found' }, 404)
  } catch (err) {
    console.error('API error', err)
    return json({ error: 'Internal server error' }, 500)
  }
}
