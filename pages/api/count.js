import { PROJECTS } from '@/lib/projectsData'
import { ACTIONS, DEVICES, PROJECT_ACTIONS, SECTIONS } from '@/lib/stats/shared'
import { increment } from '@/lib/stats/store'

// Receives page views and actions from lib/track.js and adds them to today's totals.
// Only known names are accepted, so the stored counters stay a short, fixed list.

const SLUGS = new Set(PROJECTS.map((p) => p.slug))
const SECTION_IDS = new Set(SECTIONS.map((s) => s.id))

// Groups the many hosts big sites use, such as lnkd.in and l.instagram.com
const SOURCE_GROUPS = [
  [/linkedin|lnkd\.in/, 'linkedin.com'],
  [/instagram/, 'instagram.com'],
  [/whatsapp|wa\.me/, 'whatsapp'],
  [/(^|\.)t\.co$|twitter|(^|\.)x\.com$/, 'x.com'],
  [/facebook|(^|\.)fb\.(com|me)$/, 'facebook.com'],
  [/(^|\.)google\./, 'google'],
  [/(^|\.)bing\.com$/, 'bing'],
  [/duckduckgo/, 'duckduckgo'],
  [/github/, 'github.com'],
  [/reddit/, 'reddit.com'],
]

function cleanSource(value) {
  const source = String(value || '').toLowerCase().trim().replace(/^www\./, '')
  if (!source || source === 'direct') return 'direct'
  if (!/^[a-z0-9.-]{1,60}$/.test(source)) return 'other'
  const group = SOURCE_GROUPS.find(([pattern]) => pattern.test(source))
  return group ? group[1] : source
}

function cleanPath(value) {
  const path = String(value || '')
  if (path === '/') return path
  const match = path.match(/^\/project\/([a-z0-9-]+)$/)
  return match && SLUGS.has(match[1]) ? path : null
}

function fieldsFor(body, country) {
  if (body.t === 'view') {
    const path = cleanPath(body.p)
    if (!path) return []
    const fields = ['views', `page:${path}`]
    if (body.n === true) {
      fields.push('visits', `source:${cleanSource(body.r)}`)
      if (DEVICES.includes(body.d)) fields.push(`device:${body.d}`)
      if (country) fields.push(`country:${country}`)
    }
    return fields
  }

  if (body.t === 'event') {
    if (Object.prototype.hasOwnProperty.call(ACTIONS, body.e)) return [`event:${body.e}`]
    if (PROJECT_ACTIONS.includes(body.e) && SLUGS.has(body.s)) return [`${body.e}:${body.s}`]
    if (body.e === 'section' && SECTION_IDS.has(body.s)) return [`section:${body.s}`]
  }
  return []
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).end()
    }
  }
  if (!body || typeof body !== 'object') return res.status(400).end()

  // Set by Vercel; only the two-letter country code is kept
  const country = String(req.headers['x-vercel-ip-country'] || '').toUpperCase()

  try {
    await increment(fieldsFor(body, /^[A-Z]{2}$/.test(country) ? country : null))
  } catch (err) {
    console.error('Stats count failed:', err.message)
  }
  return res.status(204).end()
}
