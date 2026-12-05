// Daily totals for the stats page. Each day is one hash of counters, such as
// `views`, `device:phone` or `open:safar`. Nothing about a single visitor is kept.
//
// Production uses Upstash Redis over its REST API (the Vercel Marketplace
// integration sets KV_REST_API_URL and KV_REST_API_TOKEN). Without it, local
// development counts in memory and production counts nothing.

const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const KEEP_SECONDS = 60 * 60 * 24 * 400

export const TIME_ZONE = process.env.STATS_TIME_ZONE || 'Asia/Kolkata'

export const storeMode = URL && TOKEN ? 'redis' : process.env.NODE_ENV === 'production' ? 'none' : 'memory'

const memory = (globalThis.__portfolioStats ||= new Map())

// Today's date in the stats time zone, as YYYY-MM-DD
export function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date())
}

// The `count` days ending today, oldest first
export function lastDays(count) {
  const end = new Date(`${today()}T00:00:00Z`)
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(end)
    day.setUTCDate(end.getUTCDate() - (count - 1 - i))
    return day.toISOString().slice(0, 10)
  })
}

async function pipeline(commands) {
  const response = await fetch(`${URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  })
  if (!response.ok) throw new Error(`Redis responded ${response.status}`)
  return (await response.json()).map((item) => {
    if (item.error) throw new Error(item.error)
    return item.result
  })
}

export async function increment(fields) {
  const unique = [...new Set(fields)]
  if (!unique.length || storeMode === 'none') return
  const day = today()

  if (storeMode === 'memory') {
    const counts = memory.get(day) || {}
    for (const field of unique) counts[field] = (counts[field] || 0) + 1
    memory.set(day, counts)
    return
  }

  const key = `stats:${day}`
  await pipeline([...unique.map((field) => ['HINCRBY', key, field, 1]), ['EXPIRE', key, KEEP_SECONDS]])
}

// [{ day, counts: { field: number } }] for the last `count` days, oldest first
export async function readDays(count) {
  const days = lastDays(count)
  if (storeMode === 'none') return days.map((day) => ({ day, counts: {} }))
  if (storeMode === 'memory') return days.map((day) => ({ day, counts: { ...(memory.get(day) || {}) } }))

  const results = await pipeline(days.map((day) => ['HGETALL', `stats:${day}`]))
  return days.map((day, i) => {
    const flat = results[i] || []
    const counts = {}
    for (let j = 0; j < flat.length; j += 2) counts[flat[j]] = Number(flat[j + 1]) || 0
    return { day, counts }
  })
}
