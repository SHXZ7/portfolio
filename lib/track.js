import { PROJECTS } from '@/lib/projectsData'

// Anonymous visit counting for the private /stats page. It sends only the page, where
// the visit came from, the screen size class and named actions. No cookies, no IDs.
// Skipped for browsers that ask not to be tracked, automated browsers, the stats page,
// and devices where the owner turned counting off from the stats page.

export const IGNORE_KEY = 'stats-ignore'
const VISIT_KEY = 'stats-visit'
const SECTIONS_KEY = 'stats-sections'

let visitCounted = false

function allowed() {
  if (typeof window === 'undefined') return false
  if (navigator.webdriver) return false
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return false
  if (window.location.pathname.startsWith('/stats')) return false
  try {
    if (localStorage.getItem(IGNORE_KEY) === '1') return false
  } catch {}
  return true
}

function send(payload) {
  const body = JSON.stringify(payload)
  try {
    if (navigator.sendBeacon && navigator.sendBeacon('/api/count', body)) return
  } catch {}
  fetch('/api/count', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {})
}

// True once per browser tab session
function firstViewOfVisit() {
  try {
    if (sessionStorage.getItem(VISIT_KEY)) return false
    sessionStorage.setItem(VISIT_KEY, '1')
    return true
  } catch {
    if (visitCounted) return false
    visitCounted = true
    return true
  }
}

function source() {
  const params = new URLSearchParams(window.location.search)
  const tagged = params.get('from') || params.get('utm_source') || params.get('ref')
  if (tagged) return tagged
  try {
    const referrer = new URL(document.referrer)
    if (referrer.host && referrer.host !== window.location.host) return referrer.hostname
    // Android apps send android-app://com.linkedin.android/
    if (referrer.protocol === 'android-app:') return referrer.host || referrer.pathname.replace(/^\/+/, '')
  } catch {}
  return 'direct'
}

function device() {
  const width = window.innerWidth
  return width < 768 ? 'phone' : width < 1024 ? 'tablet' : 'desktop'
}

export function trackView(path) {
  if (!allowed()) return
  const newVisit = firstViewOfVisit()
  send({ t: 'view', p: path, n: newVisit, ...(newVisit ? { r: source(), d: device() } : {}) })
}

export function track(event, slug) {
  if (!allowed()) return
  send({ t: 'event', e: event, ...(slug ? { s: slug } : {}) })
}

// Counts each section once per visit, when it reaches the middle of the screen
export function watchSections(ids) {
  if (!allowed() || !('IntersectionObserver' in window)) return () => {}
  let seen = []
  try {
    seen = JSON.parse(sessionStorage.getItem(SECTIONS_KEY) || '[]')
  } catch {}

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.id
        if (!entry.isIntersecting || seen.includes(id)) continue
        seen.push(id)
        try {
          sessionStorage.setItem(SECTIONS_KEY, JSON.stringify(seen))
        } catch {}
        track('section', id)
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '-45% 0px -45% 0px' }
  )
  for (const id of ids) {
    const element = document.getElementById(id)
    if (element && !seen.includes(id)) observer.observe(element)
  }
  return () => observer.disconnect()
}

const bare = (url) => String(url || '').toLowerCase().replace(/\.git$/, '').replace(/\/+$/, '')
const LINKS = new Map()
for (const project of PROJECTS) {
  if (project.live) LINKS.set(bare(project.live), ['demo', project.slug])
  if (project.github && project.github !== '#') LINKS.set(bare(project.github), ['code', project.slug])
}

// Counts CV downloads, contact links and project demo/code links wherever they appear
export function watchLinks() {
  const onClick = (event) => {
    const link = event.target.closest?.('a[href]')
    if (!link) return
    const href = link.getAttribute('href')
    if (href.includes('/cv/')) return track('cv')
    if (href.startsWith('mailto:')) return track('email')
    if (href.startsWith('tel:')) return track('phone')
    const known = LINKS.get(bare(link.href))
    if (known) return track(known[0], known[1])
    if (/linkedin\.com\/in\//i.test(href)) return track('linkedin')
    if (/^https?:\/\/(www\.)?github\.com\/shxz7\/?$/i.test(href)) return track('github')
  }
  document.addEventListener('click', onClick, true)
  return () => document.removeEventListener('click', onClick, true)
}
