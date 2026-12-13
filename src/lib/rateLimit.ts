// A simple limit, so one visitor can't use up the Gemini quota. The counts live in this server's
// memory: on Vercel each running copy has its own, so treat it as a brake, not a guarantee.
const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS = 8
const requests = new Map<string, number[]>()

export function allowRequest(visitor: string, now = Date.now()): boolean {
  const recent = (requests.get(visitor) ?? []).filter(t => now - t < WINDOW_MS)
  const allowed = recent.length < MAX_REQUESTS
  if (allowed) recent.push(now)
  requests.set(visitor, recent)

  if (requests.size > 1000) {
    for (const [key, times] of requests) if (now - times[times.length - 1] >= WINDOW_MS) requests.delete(key)
  }
  return allowed
}
