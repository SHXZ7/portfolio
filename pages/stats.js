import Head from 'next/head'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { PROJECTS } from '@/lib/projectsData'
import { ACTIONS, DEVICES, SECTIONS } from '@/lib/stats/shared'
import { IGNORE_KEY } from '@/lib/track'

// Private stats page. The data comes from /api/stats, which needs the password.

const RANGES = [7, 30, 90]
const PROJECT_BY_SLUG = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]))
const DEVICE_LABELS = { phone: 'Phones', tablet: 'Tablets', desktop: 'Desktops' }

const fullNumber = new Intl.NumberFormat('en')
const compactNumber = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const formatNumber = (n) => (n >= 10000 ? compactNumber.format(n) : fullNumber.format(n))
const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0)
const times = (n) => (n === 1 ? 'once' : `${formatNumber(n)} times`)
const plural = (n, word) => `${formatNumber(n)} ${word}${n === 1 ? '' : 's'}`

const dayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })
const shortDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' })
const asDate = (day) => new Date(`${day}T00:00:00Z`)

let regionNames = null
function countryName(code) {
  try {
    regionNames ||= new Intl.DisplayNames(['en'], { type: 'region' })
    return regionNames.of(code) || code
  } catch {
    return code
  }
}

function pageLabel(path) {
  if (path === '/') return 'Home page'
  const slug = path.replace('/project/', '')
  return PROJECT_BY_SLUG[slug] ? `${PROJECT_BY_SLUG[slug].title} page` : path
}

function sumDays(days) {
  const totals = {}
  for (const { counts } of days) {
    for (const [field, value] of Object.entries(counts)) totals[field] = (totals[field] || 0) + value
  }
  return totals
}

// [{ key, value }] for every counter starting with `prefix:`, largest first
function byPrefix(totals, prefix) {
  return Object.entries(totals)
    .filter(([field]) => field.startsWith(`${prefix}:`))
    .map(([field, value]) => ({ key: field.slice(prefix.length + 1), value }))
    .sort((a, b) => b.value - a.value)
}

const sumPrefix = (totals, prefix) => byPrefix(totals, prefix).reduce((sum, row) => sum + row.value, 0)

function summarise(days, range) {
  const current = days.slice(-range)
  const previous = days.slice(0, -range)
  const now = sumDays(current)
  const before = sumDays(previous)

  const measures = (t) => ({
    visits: t.visits || 0,
    views: t.views || 0,
    opens: sumPrefix(t, 'open'),
    cv: t['event:cv'] || 0,
    chat: t['event:chat'] || 0,
    links: sumPrefix(t, 'demo') + sumPrefix(t, 'code'),
  })

  return {
    totals: now,
    kpis: measures(now),
    previousKpis: measures(before),
    daily: current.map(({ day, counts }) => ({ day, visits: counts.visits || 0, views: counts.views || 0 })),
  }
}

function buildInsights({ totals, kpis, previousKpis, daily }, range) {
  const insights = []
  const visits = kpis.visits
  if (!visits) return insights

  const before = previousKpis.visits
  if (before) {
    const change = Math.round(((visits - before) / before) * 100)
    insights.push(
      change === 0
        ? `Visits held steady against the previous ${range} days (${formatNumber(visits)} both times).`
        : `Visits are ${change > 0 ? 'up' : 'down'} ${Math.abs(change)}% on the previous ${range} days (${formatNumber(visits)} against ${formatNumber(before)}).`
    )
  }

  const busiest = daily.reduce((best, d) => (d.visits > best.visits ? d : best), daily[0])
  if (busiest.visits > 1) insights.push(`Busiest day: ${dayFormat.format(asDate(busiest.day))}, with ${formatNumber(busiest.visits)} visits.`)

  const sources = byPrefix(totals, 'source').filter((s) => s.key !== 'direct')
  const linked = sources.reduce((sum, s) => sum + s.value, 0)
  if (sources.length) {
    insights.push(`${percent(linked, visits)}% of visits came from a link elsewhere, most often ${sources[0].key} (${plural(sources[0].value, 'visit')}).`)
  }

  const phones = totals['device:phone'] || 0
  if (phones) insights.push(`${percent(phones, visits)}% of visits were on a phone.`)

  const reachedProjects = totals['section:projects'] || 0
  const reachedContact = totals['section:contact'] || 0
  if (reachedProjects || reachedContact) {
    insights.push(`${percent(reachedProjects, visits)}% of visits scrolled to Projects, and ${percent(reachedContact, visits)}% reached Contact.`)
  }

  const opens = byPrefix(totals, 'open')
  if (opens.length) {
    const top = PROJECT_BY_SLUG[opens[0].key]
    insights.push(`Most opened project: ${top ? top.title : opens[0].key} (opened ${times(opens[0].value)}).`)
  }
  const featured = PROJECTS.filter((p) => p.id !== '03')
  const unopened = featured.filter((p) => !totals[`open:${p.slug}`]).map((p) => p.title)
  if (opens.length && unopened.length && unopened.length < featured.length) {
    insights.push(`Not opened at all: ${unopened.slice(0, 3).join(', ')}${unopened.length > 3 ? ` and ${unopened.length - 3} more` : ''}.`)
  }

  if (kpis.cv) insights.push(kpis.cv >= visits
        ? `The CV was downloaded ${times(kpis.cv)}, at least once per visit.`
        : `The CV was downloaded ${times(kpis.cv)}, about once every ${plural(Math.round(visits / kpis.cv), 'visit')}.`)
  if (kpis.chat) insights.push(`Visitors sent the AI assistant ${plural(kpis.chat, 'message')}.`)

  return insights
}

// Rounds an axis top up to 1, 2 or 5 times a power of ten
function niceMax(value) {
  if (value <= 4) return Math.max(1, value)
  const power = 10 ** Math.floor(Math.log10(value))
  return [1, 2, 5, 10].map((step) => step * power).find((top) => top >= value)
}

export default function StatsPage() {
  const [state, setState] = useState('loading')
  const [range, setRange] = useState(30)
  const [data, setData] = useState(null)
  const [fetching, setFetching] = useState(false)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const [ignoreMe, setIgnoreMe] = useState(false)

  const load = useCallback(async (days) => {
    setFetching(true)
    try {
      const response = await fetch(`/api/stats?days=${days}`, { cache: 'no-store' })
      if (response.status === 401) return setState('signed-out')
      if (response.status === 503) return setState('not-configured')
      if (!response.ok) return setState('error')
      setData(await response.json())
      setState('ready')
    } catch {
      setState('error')
    } finally {
      setFetching(false)
    }
  }, [])

  useEffect(() => {
    load(range)
  }, [load, range])

  useEffect(() => {
    try {
      setIgnoreMe(localStorage.getItem(IGNORE_KEY) === '1')
    } catch {}
  }, [])

  const setIgnore = (value) => {
    setIgnoreMe(value)
    try {
      if (value) localStorage.setItem(IGNORE_KEY, '1')
      else localStorage.removeItem(IGNORE_KEY)
    } catch {}
  }

  const signIn = async (event) => {
    event.preventDefault()
    if (!password || signingIn) return
    setSigningIn(true)
    setLoginError('')
    try {
      const response = await fetch('/api/stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (response.ok) {
        setPassword('')
        // The owner's own visits are left out from now on, on this device
        setIgnore(true)
        await load(range)
      } else if (response.status === 503) {
        setState('not-configured')
      } else {
        setLoginError('That password is not right.')
      }
    } catch {
      setLoginError('Could not reach the server. Try again.')
    } finally {
      setSigningIn(false)
    }
  }

  const signOut = async () => {
    await fetch('/api/stats', { method: 'DELETE' }).catch(() => {})
    setData(null)
    setState('signed-out')
  }

  const summary = useMemo(() => (data ? summarise(data.days, data.range) : null), [data])
  const insights = useMemo(() => (summary ? buildInsights(summary, data.range) : []), [summary, data])

  return (
    <div className="stats">
      <Head>
        <title>Stats</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      {state === 'loading' && <p className="sp-note">Loading…</p>}

      {state === 'not-configured' && (
        <section className="sp-panel sp-narrow">
          <h1>Stats are not set up</h1>
          <p className="sp-muted">Set the STATS_PASSWORD environment variable, then redeploy. The README explains the setup.</p>
        </section>
      )}

      {state === 'error' && (
        <section className="sp-panel sp-narrow">
          <h1>Could not load the stats</h1>
          <p className="sp-muted">The database did not answer. Try again in a moment.</p>
          <button type="button" className="sp-button" onClick={() => load(range)}>Try again</button>
        </section>
      )}

      {state === 'signed-out' && (
        <form className="sp-panel sp-narrow" onSubmit={signIn}>
          <h1>Site stats</h1>
          <p className="sp-muted">This page is private. Enter the password to see it.</p>
          <label htmlFor="stats-password">Password</label>
          <input
            id="stats-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          {loginError && <p className="sp-error" role="alert">{loginError}</p>}
          <button type="submit" className="sp-button is-primary" disabled={signingIn || !password}>
            {signingIn ? 'Checking…' : 'Unlock'}
          </button>
        </form>
      )}

      {state === 'ready' && summary && (
        <div className={`sp-board ${fetching ? 'is-refreshing' : ''}`}>
          <header className="sp-header">
            <div>
              <h1>Site stats</h1>
              <p className="sp-muted">
                Last {data.range} days, in {data.timeZone.replace('_', ' ')} time
              </p>
            </div>
            <div className="sp-controls">
              <div className="sp-ranges" role="group" aria-label="Date range">
                {RANGES.map((days) => (
                  <button
                    key={days}
                    type="button"
                    className={days === range ? 'is-active' : ''}
                    aria-pressed={days === range}
                    onClick={() => setRange(days)}
                  >
                    {days} days
                  </button>
                ))}
              </div>
              <button type="button" className="sp-button" onClick={signOut}>Sign out</button>
            </div>
          </header>

          {data.store !== 'redis' && (
            <p className="sp-banner">
              {data.store === 'memory'
                ? 'Local test mode: counts are kept in memory and reset when the server restarts.'
                : 'Counting is off: no database is connected. Add Upstash Redis to the Vercel project (see the README).'}
            </p>
          )}

          <label className="sp-check">
            <input type="checkbox" checked={ignoreMe} onChange={(e) => setIgnore(e.target.checked)} />
            Don't count my own visits on this device
          </label>

          <div className="sp-kpis">
            <Kpi label="Visits" value={summary.kpis.visits} before={summary.previousKpis.visits} range={data.range} />
            <Kpi label="Page views" value={summary.kpis.views} before={summary.previousKpis.views} range={data.range} />
            <Kpi label="Project opens" value={summary.kpis.opens} before={summary.previousKpis.opens} range={data.range} />
            <Kpi label="Demo and code clicks" value={summary.kpis.links} before={summary.previousKpis.links} range={data.range} />
            <Kpi label="CV downloads" value={summary.kpis.cv} before={summary.previousKpis.cv} range={data.range} />
            <Kpi label="Chat messages" value={summary.kpis.chat} before={summary.previousKpis.chat} range={data.range} />
          </div>

          <section className="sp-panel">
            <h2>Insights</h2>
            {insights.length ? (
              <ul className="sp-insights">
                {insights.map((line) => <li key={line}>{line}</li>)}
              </ul>
            ) : (
              <p className="sp-muted">No visits yet in this period. Insights appear once people start visiting.</p>
            )}
          </section>

          <section className="sp-panel">
            <h2>Visits per day</h2>
            <DailyChart days={summary.daily} />
          </section>

          <div className="sp-grid">
            <RankedPanel
              title="Projects opened"
              empty="No project details opened yet."
              rows={PROJECTS.map((p) => {
                const demo = summary.totals[`demo:${p.slug}`] || 0
                const code = summary.totals[`code:${p.slug}`] || 0
                return {
                  key: p.slug,
                  label: p.title,
                  value: summary.totals[`open:${p.slug}`] || 0,
                  note: demo || code ? `${demo} demo · ${code} code clicks` : '',
                }
              }).filter((row) => row.value || row.note).sort((a, b) => b.value - a.value)}
            />
            <RankedPanel
              title="How far visits scroll"
              subtitle="Share of visits that reached each section"
              keepOrder
              share={summary.kpis.visits}
              rows={SECTIONS.map((s) => ({ key: s.id, label: s.label, value: summary.totals[`section:${s.id}`] || 0 }))}
              empty="No visits yet."
            />
            <RankedPanel
              title="Where visits come from"
              share={summary.kpis.visits}
              rows={byPrefix(summary.totals, 'source').map((s) => ({ key: s.key, label: s.key === 'direct' ? 'Direct or unknown' : s.key, value: s.value }))}
              empty="No visits yet."
            />
            <RankedPanel
              title="Pages viewed"
              rows={byPrefix(summary.totals, 'page').map((p) => ({ key: p.key, label: pageLabel(p.key), value: p.value }))}
              empty="No page views yet."
            />
            <RankedPanel
              title="Devices"
              keepOrder
              share={summary.kpis.visits}
              rows={DEVICES.map((d) => ({ key: d, label: DEVICE_LABELS[d], value: summary.totals[`device:${d}`] || 0 }))}
              empty="No visits yet."
            />
            <RankedPanel
              title="Countries"
              share={summary.kpis.visits}
              rows={byPrefix(summary.totals, 'country').map((c) => ({ key: c.key, label: countryName(c.key), value: c.value }))}
              limit={8}
              empty="No countries recorded yet. Countries are only known on the live site."
            />
            <RankedPanel
              title="Actions"
              rows={Object.entries(ACTIONS)
                .map(([key, label]) => ({ key, label, value: summary.totals[`event:${key}`] || 0 }))
                .filter((row) => row.value)
                .sort((a, b) => b.value - a.value)}
              empty="No downloads, messages or contact clicks yet."
            />
          </div>

          <p className="sp-footnote">
            Counts are daily totals only: no names, addresses or cookies are stored for visitors. Browsers that ask
            not to be tracked are not counted.
          </p>
        </div>
      )}

      <style jsx>{`
        .stats {
          --surface: #0b1505;
          --line: rgba(255, 255, 255, 0.08);
          --ink: #f8f8f6;
          --muted: rgba(248, 248, 246, 0.66);
          --soft: rgba(248, 248, 246, 0.45);
          --accent: #c8ff5c;
          min-height: 100vh;
          padding: clamp(24px, 5vw, 64px) clamp(16px, 5vw, 64px) 64px;
          background: #040d00;
          color: var(--ink);
        }
        .stats :global(h1) {
          margin: 0 0 6px;
          font-size: clamp(28px, 4vw, 40px);
          font-weight: 600;
          letter-spacing: -0.01em;
        }
        .stats :global(h2) {
          margin: 0 0 16px;
          font-size: 17px;
          font-weight: 600;
        }
        .stats :global(.sp-muted) {
          margin: 0;
          color: var(--muted);
          font-size: 14px;
          line-height: 1.5;
        }
        .sp-note {
          color: var(--muted);
        }
        .stats :global(.sp-panel) {
          background: var(--surface);
          border: 1px solid var(--line);
          border-radius: 16px;
          padding: 22px;
        }
        .sp-narrow {
          max-width: 420px;
          margin: 10vh auto 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .sp-narrow label {
          margin-top: 8px;
          font-size: 13px;
          color: var(--muted);
        }
        .sp-narrow input {
          height: 46px;
          padding: 0 14px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: #040d00;
          color: var(--ink);
          font: inherit;
          font-size: 16px;
        }
        .sp-narrow input:focus {
          outline: 2px solid var(--accent);
          outline-offset: 1px;
        }
        .sp-error {
          margin: 0;
          color: #ffb4a8;
          font-size: 14px;
        }
        .sp-button {
          height: 42px;
          padding: 0 18px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: transparent;
          color: var(--ink);
          font: inherit;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        .sp-button.is-primary {
          margin-top: 6px;
          border-color: var(--accent);
          background: var(--accent);
          color: #0a1200;
        }
        .sp-button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        .sp-board {
          max-width: 1180px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
          transition: opacity 200ms ease;
        }
        .sp-board.is-refreshing {
          opacity: 0.55;
        }
        .sp-header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: flex-end;
          gap: 16px;
        }
        .sp-controls {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .sp-ranges {
          display: flex;
          padding: 3px;
          border: 1px solid var(--line);
          border-radius: 12px;
          background: var(--surface);
        }
        .sp-ranges button {
          height: 34px;
          padding: 0 14px;
          border: 0;
          border-radius: 9px;
          background: none;
          color: var(--muted);
          font: inherit;
          font-size: 14px;
          cursor: pointer;
        }
        .sp-ranges button.is-active {
          background: rgba(200, 255, 92, 0.14);
          color: var(--ink);
          font-weight: 600;
        }
        .sp-banner {
          margin: 0;
          padding: 12px 16px;
          border-radius: 12px;
          border: 1px solid rgba(200, 255, 92, 0.3);
          background: rgba(200, 255, 92, 0.06);
          color: var(--ink);
          font-size: 14px;
        }
        .sp-check {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--muted);
          font-size: 14px;
          cursor: pointer;
        }
        .sp-check input {
          width: 18px;
          height: 18px;
          accent-color: var(--accent);
        }
        .sp-kpis {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 12px;
        }
        .sp-insights {
          margin: 0;
          padding: 0;
          list-style: none;
          display: grid;
          gap: 10px;
        }
        .sp-insights li {
          position: relative;
          padding-left: 18px;
          color: var(--ink);
          font-size: 15px;
          line-height: 1.5;
        }
        .sp-insights li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0.6em;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent);
        }
        .sp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 20px;
        }
        .sp-footnote {
          margin: 4px 0 0;
          color: var(--soft);
          font-size: 13px;
          line-height: 1.5;
        }
        @media (max-width: 420px) {
          .sp-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}

function Kpi({ label, value, before, range }) {
  let delta = null
  if (before) {
    const change = Math.round(((value - before) / before) * 100)
    delta = `${change > 0 ? '+' : ''}${change}% vs previous ${range} days`
  } else if (value) {
    delta = `None in the previous ${range} days`
  }
  return (
    <div className="kpi">
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{formatNumber(value)}</strong>
      {delta && <span className="kpi-delta">{delta}</span>}
      <style jsx>{`
        .kpi {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 16px 18px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 14px;
          background: #0b1505;
        }
        .kpi-label {
          color: rgba(248, 248, 246, 0.66);
          font-size: 13px;
        }
        .kpi-value {
          font-size: 30px;
          font-weight: 600;
          line-height: 1.15;
        }
        .kpi-delta {
          color: rgba(248, 248, 246, 0.5);
          font-size: 12px;
        }
      `}</style>
    </div>
  )
}

function DailyChart({ days }) {
  const [hover, setHover] = useState(null)
  const top = niceMax(Math.max(0, ...days.map((d) => d.visits)))
  const ticks = top <= 4 ? Array.from({ length: top + 1 }, (_, i) => i) : [0, top / 2, top]
  const labelled = [0, Math.floor((days.length - 1) / 2), days.length - 1]

  const show = (index, event) => {
    const column = event.currentTarget
    setHover({ index, x: column.offsetLeft + column.offsetWidth / 2 })
  }

  return (
    <div className="chart">
      <div className="chart-plot">
        <div className="chart-axis" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} style={{ bottom: `${(tick / top) * 100}%` }}>{formatNumber(tick)}</span>
          ))}
        </div>
        <div className="chart-area" onPointerLeave={() => setHover(null)}>
          {ticks.map((tick) => (
            <div key={tick} className="chart-grid" style={{ bottom: `${(tick / top) * 100}%` }} />
          ))}
          <div className="chart-columns">
            {days.map((d, i) => (
              <div
                key={d.day}
                className={`chart-column ${hover?.index === i ? 'is-hovered' : ''}`}
                tabIndex={0}
                aria-label={`${dayFormat.format(asDate(d.day))}: ${d.visits} visits, ${d.views} page views`}
                onPointerEnter={(e) => show(i, e)}
                onFocus={(e) => show(i, e)}
                onBlur={() => setHover(null)}
              >
                <div className="chart-bar" style={{ height: `${(d.visits / top) * 100}%` }} />
              </div>
            ))}
          </div>
          {hover && (
            <div className="chart-tip" style={{ left: hover.x }} aria-hidden="true">
              <strong>{formatNumber(days[hover.index].visits)} visits</strong>
              <span>{formatNumber(days[hover.index].views)} page views</span>
              <span>{dayFormat.format(asDate(days[hover.index].day))}</span>
            </div>
          )}
        </div>
      </div>
      <div className="chart-dates" aria-hidden="true">
        {labelled.map((i, n) => (
          <span key={n} style={{ left: `${((i + 0.5) / days.length) * 100}%` }}>
            {shortDayFormat.format(asDate(days[i].day))}
          </span>
        ))}
      </div>
      <details className="chart-table">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr><th>Day</th><th>Visits</th><th>Page views</th></tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => (
              <tr key={d.day}>
                <td>{dayFormat.format(asDate(d.day))}</td>
                <td>{formatNumber(d.visits)}</td>
                <td>{formatNumber(d.views)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      <style jsx>{`
        .chart-plot {
          display: grid;
          grid-template-columns: 40px 1fr;
          height: 220px;
          margin-top: 8px;
        }
        .chart-axis {
          position: relative;
        }
        .chart-axis span {
          position: absolute;
          right: 10px;
          transform: translateY(50%);
          color: rgba(248, 248, 246, 0.45);
          font-size: 12px;
        }
        .chart-area {
          position: relative;
        }
        .chart-grid {
          position: absolute;
          left: 0;
          right: 0;
          height: 1px;
          background: rgba(255, 255, 255, 0.08);
        }
        .chart-columns {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: stretch;
          gap: 2px;
        }
        .chart-column {
          flex: 1 1 0;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          outline: none;
          cursor: default;
        }
        .chart-bar {
          width: 100%;
          max-width: 24px;
          border-radius: 4px 4px 0 0;
          background: #c8ff5c;
          transition: filter 150ms ease;
        }
        .chart-column.is-hovered {
          background: rgba(255, 255, 255, 0.04);
        }
        .chart-column.is-hovered .chart-bar {
          filter: brightness(1.15);
        }
        .chart-column:focus-visible {
          box-shadow: inset 0 0 0 2px rgba(200, 255, 92, 0.6);
          border-radius: 4px;
        }
        .chart-tip {
          position: absolute;
          top: -8px;
          transform: translate(-50%, -100%);
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 8px 12px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: #142010;
          white-space: nowrap;
          pointer-events: none;
          font-size: 12px;
          color: rgba(248, 248, 246, 0.7);
          z-index: 2;
        }
        .chart-tip strong {
          color: #f8f8f6;
          font-size: 15px;
        }
        .chart-dates {
          position: relative;
          height: 22px;
          margin: 8px 0 0 40px;
        }
        .chart-dates span {
          position: absolute;
          transform: translateX(-50%);
          white-space: nowrap;
          color: rgba(248, 248, 246, 0.45);
          font-size: 12px;
        }
        .chart-dates span:first-child {
          transform: none;
          left: 0 !important;
        }
        .chart-dates span:last-child {
          transform: translateX(-100%);
          left: auto !important;
          right: 0;
        }
        .chart-table {
          margin-top: 12px;
          font-size: 14px;
          color: rgba(248, 248, 246, 0.66);
        }
        .chart-table summary {
          cursor: pointer;
          width: fit-content;
        }
        .chart-table table {
          margin-top: 10px;
          border-collapse: collapse;
          min-width: 320px;
        }
        .chart-table th,
        .chart-table td {
          padding: 6px 16px 6px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          text-align: left;
          font-weight: 400;
        }
        .chart-table th {
          color: rgba(248, 248, 246, 0.45);
        }
        .chart-table td {
          color: #f8f8f6;
        }
      `}</style>
    </div>
  )
}

function RankedPanel({ title, subtitle, rows, empty, share, keepOrder = false, limit = 10 }) {
  let shown = keepOrder ? rows : [...rows].sort((a, b) => b.value - a.value)
  if (shown.length > limit) {
    const rest = shown.slice(limit - 1).reduce((sum, row) => sum + row.value, 0)
    shown = [...shown.slice(0, limit - 1), { key: '__other', label: 'Other', value: rest }]
  }
  const max = Math.max(0, ...shown.map((row) => row.value))
  const hasData = max > 0

  return (
    <section className="ranked">
      <h2>{title}</h2>
      {subtitle && <p className="ranked-subtitle">{subtitle}</p>}
      {hasData ? (
        <ul>
          {shown.map((row) => (
            <li key={row.key}>
              <div className="ranked-label">
                <span>{row.label}</span>
                {row.note && <small>{row.note}</small>}
              </div>
              <div className="ranked-bar-row">
                <div className="ranked-bar" style={{ width: `${(row.value / max) * 78}%`, minWidth: row.value ? 2 : 0 }} />
                <span className="ranked-value">
                  {formatNumber(row.value)}
                  {share ? <em> · {percent(row.value, share)}%</em> : null}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ranked-empty">{empty}</p>
      )}
      <style jsx>{`
        .ranked {
          background: #0b1505;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 22px;
        }
        .ranked h2 {
          margin: 0 0 4px;
          font-size: 17px;
          font-weight: 600;
        }
        .ranked-subtitle {
          margin: 0;
          color: rgba(248, 248, 246, 0.5);
          font-size: 13px;
        }
        ul {
          margin: 16px 0 0;
          padding: 0;
          list-style: none;
          display: grid;
          gap: 12px;
        }
        .ranked-label {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          font-size: 14px;
          color: #f8f8f6;
        }
        .ranked-label small {
          color: rgba(248, 248, 246, 0.5);
          font-size: 12px;
          white-space: nowrap;
        }
        .ranked-bar-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 5px;
          min-height: 18px;
        }
        .ranked-bar {
          height: 10px;
          border-radius: 0 4px 4px 0;
          background: #c8ff5c;
        }
        .ranked-value {
          color: #f8f8f6;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
        }
        .ranked-value em {
          color: rgba(248, 248, 246, 0.5);
          font-style: normal;
          font-weight: 400;
        }
        .ranked-empty {
          margin: 14px 0 0;
          color: rgba(248, 248, 246, 0.5);
          font-size: 14px;
        }
      `}</style>
    </section>
  )
}
