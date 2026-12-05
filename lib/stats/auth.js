import crypto from 'node:crypto'

// The stats page is unlocked with STATS_PASSWORD. A correct password sets a signed,
// HttpOnly cookie that only the stats API receives, valid for 30 days or until the
// password changes.

const COOKIE = 'stats_session'
const MAX_AGE = 60 * 60 * 24 * 30

const secret = () => process.env.STATS_PASSWORD || ''
export const isConfigured = () => secret().length > 0

const sign = (expires) => crypto.createHmac('sha256', secret()).update(`stats-session:${expires}`).digest()
const digest = (value) => crypto.createHash('sha256').update(String(value)).digest()

export function passwordMatches(given) {
  return isConfigured() && crypto.timingSafeEqual(digest(given), digest(secret()))
}

function cookie(value, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${COOKIE}=${value}; Path=/api/stats; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`
}

export function sessionCookie() {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE
  return cookie(`${expires}.${sign(expires).toString('hex')}`, MAX_AGE)
}

export const clearedCookie = () => cookie('', 0)

export function hasSession(req) {
  if (!isConfigured()) return false
  const [expires, signature] = String(req.cookies?.[COOKIE] || '').split('.')
  if (!/^\d+$/.test(expires) || Number(expires) < Date.now() / 1000) return false
  if (!/^[0-9a-f]{64}$/.test(signature || '')) return false
  return crypto.timingSafeEqual(Buffer.from(signature, 'hex'), sign(expires))
}
