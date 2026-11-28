import { useEffect, useRef, useState } from 'react'
import ScrollIn from './ScrollIn'

// A role becomes active once its top passes this fraction of the screen height
const MARKER = 0.45

// Timeline of roles. On wider screens the active role's date stays pinned on the left.
export default function ExperienceSection({ roles, theme = 'dark' }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [expanded, setExpanded] = useState({}) // phones: which roles show all their details
  const listRef = useRef(null)
  const fillRef = useRef(null)
  const isDark = theme === 'dark'
  const active = roles[activeIndex] || roles[0]

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    let frame = 0

    const update = () => {
      frame = 0
      const marker = window.innerHeight * MARKER
      const { top, height } = list.getBoundingClientRect()
      fillRef.current.style.height = `${Math.min(Math.max(marker - top, 0), height)}px`

      let next = 0
      list.querySelectorAll(':scope > .experience-role').forEach((item, index) => {
        if (item.getBoundingClientRect().top <= marker) next = index
      })
      setActiveIndex(next)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [roles])

  return (
    <div className={`experience ${isDark ? 'is-dark' : 'is-light'}`}>
      <ScrollIn>
        <div className="type-header">
          <h2 className={`type-title ${
            isDark ? 'text-white' : 'text-[#14260a]'
          }`}>
            Work Experience
          </h2>
          <p className={`type-lead ${
            isDark ? 'text-white/70' : 'text-[#37492b]'
          }`}>
            Hands-on experience across LLM evaluation, full-stack web applications, data pipelines, and analytics.
          </p>
        </div>
      </ScrollIn>

      <div className="experience-body">
        {/* Repeats the active list entry, so it is hidden from screen readers */}
        <div className="experience-side" aria-hidden="true">
          <div className="experience-pin">
            <div className="experience-current" key={active.id}>
              <p className="experience-year">{active.year}</p>
              <p className="experience-dates">{active.dates}</p>
              <p className="experience-company">{active.company}</p>
            </div>
          </div>
        </div>

        <ol className="experience-list" ref={listRef}>
          <li className="experience-track" role="presentation" aria-hidden="true">
            <span ref={fillRef} />
          </li>
          {roles.map((role, index) => (
            <li
              key={role.id}
              className={`experience-role ${index === activeIndex ? 'is-active' : ''}`}
              aria-current={index === activeIndex ? 'step' : undefined}
            >
              <span className="experience-dot" aria-hidden="true" />
              <ScrollIn>
                <div className={`experience-content ${expanded[role.id] ? 'is-expanded' : ''}`}>
                  <p className="experience-when">{role.dates}</p>
                  <h4>{role.role}</h4>
                  <p className="experience-where">
                    {role.company}
                    {role.badges?.map((badge) => (
                      <span key={badge}>{badge}</span>
                    ))}
                  </p>
                  <ul id={`role-${role.id}-details`}>
                    {role.achievements.map((achievement) => (
                      <li key={achievement}>{achievement}</li>
                    ))}
                  </ul>
                  {/* Only worth offering when something is actually hidden */}
                  {(role.achievements.length > 1 || role.achievements.join('').length > 110) && (
                    <button
                      type="button"
                      className="experience-more"
                      aria-expanded={Boolean(expanded[role.id])}
                      aria-controls={`role-${role.id}-details`}
                      onClick={() => setExpanded((open) => ({ ...open, [role.id]: !open[role.id] }))}
                    >
                      {expanded[role.id] ? 'Show less' : 'Read more'}
                    </button>
                  )}
                </div>
              </ScrollIn>
            </li>
          ))}
        </ol>
      </div>

      <style jsx>{`
        .experience {
          --text: #ffffff;
          --muted: rgba(255, 255, 255, 0.55);
          --line: rgba(255, 255, 255, 0.14);
          --accent: #c8ff5c;
          --page: #060606;
        }

        .experience.is-light {
          --text: #14260a;
          --muted: #55664a;
          --line: rgba(30, 62, 8, 0.18);
          --accent: #4a7511;
          --page: #eff6e1;
        }

        .experience-body {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          column-gap: clamp(32px, 5vw, 72px);
        }

        .experience-pin {
          position: sticky;
          top: max(96px, 28vh);
          padding-top: 24px;
        }

        .experience-current {
          animation: experience-in 450ms ease both;
        }

        @keyframes experience-in {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }

        .experience-year {
          margin: 0;
          color: var(--text);
          font-family: var(--font-heading);
          font-size: clamp(80px, 13vw, 180px);
          font-weight: 700;
          line-height: 0.95;
          letter-spacing: -0.02em;
        }

        .experience-dates {
          margin: 18px 0 6px;
          color: var(--accent);
          font-size: clamp(18px, 2vw, 26px);
          font-weight: 600;
        }

        .experience-company {
          margin: 0;
          color: var(--muted);
          font-size: clamp(16px, 1.6vw, 22px);
          font-weight: 400;
        }

        .experience-list {
          position: relative;
          margin: 0;
          /* Room for the last role to reach the marker while the date is still pinned */
          padding: 0 0 16vh;
          list-style: none;
        }

        .experience-track {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 6px;
          width: 1px;
          background: var(--line);
        }

        .experience-track span {
          display: block;
          width: 1px;
          height: 0;
          background: var(--accent);
        }

        .experience-role {
          position: relative;
          min-height: 46vh;
          padding: 48px 0 0 44px;
        }

        .experience-dot {
          position: absolute;
          top: 52px;
          left: 1px;
          width: 11px;
          height: 11px;
          border: 1px solid var(--muted);
          border-radius: 50%;
          background: var(--page);
          transition: background-color 300ms ease, border-color 300ms ease, box-shadow 300ms ease;
        }

        .experience-role.is-active .experience-dot {
          border-color: var(--accent);
          background: var(--accent);
          box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 18%, transparent);
        }

        .experience-content {
          opacity: 0.42;
          transition: opacity 350ms ease;
        }

        .experience-role.is-active .experience-content {
          opacity: 1;
        }

        .experience-when {
          margin: 0 0 8px;
          color: var(--muted);
          font-size: 14px;
          font-weight: 400;
        }

        h4 {
          margin: 0 0 8px;
          color: var(--text);
          font-size: clamp(24px, 2.8vw, 38px);
          font-weight: 600;
          line-height: 1.12;
          letter-spacing: -0.01em;
        }

        .experience-where {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin: 0 0 18px;
          color: var(--text);
          font-size: 16px;
          font-weight: 400;
        }

        .experience-where span {
          padding: 3px 10px;
          border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
          border-radius: 999px;
          background: color-mix(in srgb, var(--accent) 10%, transparent);
          color: var(--accent);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        ul li {
          margin-bottom: 10px;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.65;
        }

        .experience-more {
          display: none;
        }

        @media (max-width: 767px) {
          .experience-body {
            grid-template-columns: 1fr;
          }

          .experience-side {
            display: none;
          }

          .experience-list {
            padding-bottom: 0;
          }

          .experience-role {
            min-height: 0;
            padding: 22px 0 4px 30px;
          }

          .experience-dot {
            top: 26px;
          }

          .experience-content {
            opacity: 0.7;
          }

          h4 {
            font-size: 21px;
          }

          .experience-where {
            margin-bottom: 10px;
            font-size: 14.5px;
          }

          ul li {
            margin-bottom: 8px;
            font-size: 13.5px;
            line-height: 1.55;
          }

          /* Closed: the first point only, cut to two lines */
          .experience-content:not(.is-expanded) ul li:nth-child(n + 2) {
            display: none;
          }

          .experience-content:not(.is-expanded) ul li:first-child {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            overflow: hidden;
          }

          .experience-more {
            display: inline-flex;
            align-items: center;
            min-height: 40px;
            padding: 0;
            border: 0;
            background: none;
            color: var(--accent);
            font-size: 13.5px;
            font-weight: 600;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .experience-current {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}
