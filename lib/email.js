import { Resend } from 'resend'

const apiKey = process.env.RESEND_API_KEY
const SENDER = process.env.SENDER_EMAIL || 'onboarding@resend.dev'
const OWNER = process.env.OWNER_EMAIL
const SITE = process.env.NEXT_PUBLIC_BASE_URL || 'https://securitysecrets.in'

let _resend = null
function client() {
  if (!apiKey) return null
  if (!_resend) _resend = new Resend(apiKey)
  return _resend
}

function escape(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Owner notification — clean gradient-themed HTML, reply-to set to the visitor.
function ownerHtml({ name, email, subject, message }) {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#0A0A0C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0A0A0C;padding:40px 20px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#111114;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;">
        <tr><td style="background:linear-gradient(135deg,#4F8EF7 0%,#9B59F5 100%);padding:28px 32px;">
          <div style="color:#fff;font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:0.9;">Security Secrets</div>
          <div style="color:#fff;font-size:22px;font-weight:600;margin-top:6px;">New contact form submission</div>
        </td></tr>
        <tr><td style="padding:32px;color:#e2e8f0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="padding:8px 0;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">From</td></tr>
            <tr><td style="padding:0 0 16px 0;color:#fff;font-size:15px;"><strong>${escape(name)}</strong> &lt;<a href="mailto:${escape(email)}" style="color:#9B59F5;text-decoration:none;">${escape(email)}</a>&gt;</td></tr>
            <tr><td style="padding:8px 0;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Subject</td></tr>
            <tr><td style="padding:0 0 16px 0;color:#fff;font-size:15px;">${escape(subject) || '<span style="color:#64748b;">(no subject)</span>'}</td></tr>
            <tr><td style="padding:8px 0;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Message</td></tr>
            <tr><td style="padding:0 0 8px 0;color:#e2e8f0;font-size:15px;line-height:1.7;white-space:pre-wrap;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:16px;">${escape(message)}</td></tr>
          </table>
          <div style="margin-top:28px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.08);">
            <a href="mailto:${escape(email)}" style="display:inline-block;background:linear-gradient(135deg,#4F8EF7 0%,#9B59F5 100%);color:#fff;padding:10px 20px;border-radius:999px;text-decoration:none;font-size:13px;font-weight:500;">Reply to ${escape(name)}</a>
          </div>
        </td></tr>
        <tr><td style="padding:16px 32px;background:rgba(255,255,255,0.02);color:#64748b;font-size:11px;">Delivered by Resend · ${SITE}</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`
}

/**
 * Emails a contact form message to the site owner, with reply-to set to the visitor.
 * Throws if it can't be sent. Nothing is ever sent to the address typed into the form: an automatic
 * reply would let anyone use this domain to email strangers.
 */
export async function sendContactEmail({ name, email, subject, message }) {
  const resend = client()
  if (!resend || !OWNER) throw new Error('Resend not configured (missing RESEND_API_KEY or OWNER_EMAIL)')
  const { error } = await resend.emails.send({
    from: `Security Secrets <${SENDER}>`,
    to: [OWNER],
    subject: subject ? `Contact: ${subject}` : 'New contact form submission',
    html: ownerHtml({ name, email, subject, message }),
    replyTo: email,
  })
  if (error) throw new Error(error.message || 'Resend rejected the email')
}
