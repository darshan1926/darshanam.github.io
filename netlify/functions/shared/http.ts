export type FunctionEvent = {
  body?: string | null
  headers?: Record<string, string | undefined>
  httpMethod?: string
  path?: string
}

export type FunctionResponse = { statusCode: number; headers: Record<string, string>; body: string }

export function json(statusCode: number, body: unknown): FunctionResponse {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
    body: JSON.stringify(body),
  }
}

const requestWindows = new Map<string, number[]>()

// Per-instance protection; configure Netlify edge/provider limits for a
// distributed limit across warm function instances.
export function rateLimit(key: string, maximum: number, windowMs: number) {
  const now = Date.now()
  const recent = (requestWindows.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs)
  recent.push(now)
  requestWindows.set(key, recent)
  if (requestWindows.size > 2000) {
    for (const [candidate, timestamps] of requestWindows) {
      if (timestamps.every((timestamp) => now - timestamp >= windowMs)) requestWindows.delete(candidate)
    }
  }
  return recent.length <= maximum
}

export function clientAddress(headers: FunctionEvent['headers']) {
  // Netlify supplies this header. Do not trust arbitrary X-Forwarded-For input.
  return headers?.['x-nf-client-connection-ip'] ?? 'unknown'
}

export function readJson(body?: string | null) {
  if (!body || body.length > 6500) return null
  try { return JSON.parse(body) as unknown } catch { return null }
}
