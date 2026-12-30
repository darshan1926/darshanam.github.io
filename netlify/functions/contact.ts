import { z } from 'zod'
import { clientAddress, json, rateLimit, readJson, type FunctionEvent, type FunctionResponse } from './shared/http'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const requestSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254).regex(emailPattern),
  company: z.string().trim().max(120).optional().default(''),
  subject: z.string().trim().min(1).max(160),
  message: z.string().trim().min(1).max(4000),
  website: z.string().max(0).optional().default(''),
}).strict()

export default async function handler(event: FunctionEvent): Promise<FunctionResponse> {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed.' })
  const ip = clientAddress(event.headers)
  if (!rateLimit(`contact:${ip}`, 4, 60 * 60_000)) return json(429, { error: 'Please wait before sending another message.' })
  const parsed = requestSchema.safeParse(readJson(event.body))
  if (!parsed.success) return json(400, { error: 'Please check the form fields and try again.' })
  const { name, email, company, subject, message, website } = parsed.data
  if (website) return json(400, { error: 'Unable to accept this message.' })
  const apiKey = process.env.RESEND_API_KEY
  const recipient = process.env.CONTACT_TO_EMAIL
  const sender = process.env.RESEND_FROM_EMAIL
  if (!apiKey || !recipient || !sender || !emailPattern.test(recipient)) return json(503, { error: 'Message delivery is not configured.' })

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: email,
        subject: `Portfolio inquiry: ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\nCompany: ${company || 'Not provided'}\n\n${message}`,
      }),
    })
    if (!response.ok) return json(502, { error: 'The email service did not accept the message.' })
    return json(200, { accepted: true })
  } catch {
    return json(502, { error: 'The email service could not be reached.' })
  } finally {
    clearTimeout(timeout)
  }
}
