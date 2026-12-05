import { clearedCookie, hasSession, isConfigured, passwordMatches, sessionCookie } from '@/lib/stats/auth'
import { readDays, storeMode, TIME_ZONE } from '@/lib/stats/store'

// POST { password } signs in, GET ?days=7|30|90 returns the totals, DELETE signs out.

const RANGES = [7, 30, 90]
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex')

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', clearedCookie())
    return res.status(204).end()
  }

  if (!isConfigured()) return res.status(503).json({ error: 'not-configured' })

  if (req.method === 'POST') {
    if (!passwordMatches(req.body?.password)) {
      // Slows down guessing
      await wait(1000)
      return res.status(401).json({ error: 'wrong-password' })
    }
    res.setHeader('Set-Cookie', sessionCookie())
    return res.status(204).end()
  }

  if (req.method !== 'GET') return res.status(405).end()
  if (!hasSession(req)) return res.status(401).json({ error: 'signed-out' })

  const range = RANGES.includes(Number(req.query.days)) ? Number(req.query.days) : 30
  try {
    // Twice the range, so the page can compare with the period before
    const days = await readDays(range * 2)
    return res.status(200).json({ range, store: storeMode, timeZone: TIME_ZONE, days })
  } catch (err) {
    console.error('Stats read failed:', err.message)
    return res.status(502).json({ error: 'store-unavailable' })
  }
}
