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

// Auto-reply to the visitor.
function autoReplyHtml({ name }) {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#0A0A0C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0A0A0C;padding:40px 20px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#111114;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;">
        <tr><td style="background:linear-gradient(135deg,#4F8EF7 0%,#9B59F5 100%);padding:32px 32px 28px 32px;text-align:center;">
          <div style="color:#fff;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;opacity:0.85;">Security Secrets</div>
          <div style="color:#fff;font-size:24px;font-weight:600;margin-top:10px;">Got your message, ${escape(name)} 👋</div>
        </td></tr>
        <tr><td style="padding:32px;color:#cbd5e1;font-size:15px;line-height:1.7;">
          <p style="margin:0 0 14px 0;">Thanks for reaching out — your note has landed in my inbox and I've been notified.</p>
          <p style="margin:0 0 14px 0;">I read every serious inquiry and typically reply within <strong style="color:#fff;">2 business days</strong>. If it's urgent, feel free to follow up on the same thread.</p>
          <p style="margin:0 0 24px 0;">In the meantime, if you're here for cybersecurity content, you might enjoy the latest posts on the blog:</p>
          <div style="text-align:center;margin:24px 0 8px 0;">
            <a href="${SITE}/blog" style="display:inline-block;background:linear-gradient(135deg,#4F8EF7 0%,#9B59F5 100%);color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-size:14px;font-weight:500;">Read the blog →</a>
          </div>
          <p style="margin:28px 0 0 0;color:#94a3b8;font-size:13px;">Decoding Cyber Threats. Simplifying Security.</p>
        </td></tr>
        <tr><td style="padding:16px 32px;background:rgba(255,255,255,0.02);color:#64748b;font-size:11px;text-align:center;">
          This is an automated confirmation. Don't worry — a real human will reply to your original message.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`
}

/**
 * Sends two emails in parallel:
 *  - Owner notification (with reply-to set to the visitor so owner can reply directly)
 *  - Auto-reply to the visitor
 *
 * Non-blocking to the caller: returns { notified: bool, autoReplied: bool, errors: string[] }.
 * We swallow individual errors so one failure (e.g., unverified recipient in sandbox)
 * doesn't fail the other.
 */
export async function sendContactEmails({ name, email, subject, message }) {
  const resend = client()
  if (!resend || !OWNER) {
    return { notified: false, autoReplied: false, errors: ['Resend not configured (missing API key or OWNER_EMAIL)'] }
  }

  const errors = []
  const subj = subject ? `Contact: ${subject}` : 'New contact form submission'

  const [ownerRes, replyRes] = await Promise.allSettled([
    resend.emails.send({
      from: `Security Secrets <${SENDER}>`,
      to: [OWNER],
      subject: subj,
      html: ownerHtml({ name, email, subject, message }),
      replyTo: email,
    }),
    resend.emails.send({
      from: `Security Secrets <${SENDER}>`,
      to: [email],
      subject: "Thanks for reaching out — Security Secrets",
      html: autoReplyHtml({ name }),
    }),
  ])

  const ok = (r) => r.status === 'fulfilled' && !r.value?.error
  if (!ok(ownerRes)) errors.push('owner:' + (ownerRes.reason?.message || ownerRes.value?.error?.message || 'failed'))
  if (!ok(replyRes)) errors.push('autoreply:' + (replyRes.reason?.message || replyRes.value?.error?.message || 'failed'))

  return {
    notified: ok(ownerRes),
    autoReplied: ok(replyRes),
    errors,
  }
}
