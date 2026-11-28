import { useEffect, useRef } from 'react'

/*
 * Stat panels that stay pinned while vertical scrolling slides them left.
 * The styles are in globals.css. Browsers without scroll-driven animations, and
 * visitors who prefer less motion, get a plain grid instead.
 */
export default function StatsRail({ stats, theme = 'dark' }) {
  const railRef = useRef(null)
  const viewRef = useRef(null)
  const trackRef = useRef(null)

  // How far the row has to travel for its last panel to come fully into view
  useEffect(() => {
    const view = viewRef.current
    const track = trackRef.current
    const measure = () => {
      const travel = Math.max(0, track.scrollWidth - view.clientWidth)
      railRef.current.style.setProperty('--travel', `${travel}px`)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(view)
    observer.observe(track)
    measure()
    return () => observer.disconnect()
  }, [stats])

  return (
    <div ref={railRef} className={`stats-rail ${theme === 'dark' ? 'is-dark' : 'is-light'}`}>
      <div ref={viewRef} className="stats-view">
        <ul ref={trackRef} className="stats-track">
          {stats.map((stat) => (
            <li key={stat.id} className="stats-panel">
              <h4>{stat.label}</h4>
              <p className="stats-value">{stat.value}</p>
              <p className="stats-note">{stat.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
