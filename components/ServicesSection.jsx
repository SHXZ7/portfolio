import { useState } from 'react'

// Each description is an intro paragraph followed by "•" bullet lines
function splitDescription(text) {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  return {
    intro: lines.filter((line) => !line.startsWith('•')).join(' '),
    points: lines.filter((line) => line.startsWith('•')).map((line) => line.replace(/^•\s*/, '')),
  }
}

// Columns that widen on hover, focus or tap to reveal each service. Stacks on mobile.
export default function ServicesSection({ services, theme = 'dark' }) {
  const [activeId, setActiveId] = useState(services[0]?.id)

  return (
    <div className={`services ${theme === 'dark' ? 'is-dark' : 'is-light'}`}>
      <div className="services-heading">
        <h2 className="type-title">How can I help you?</h2>
      </div>

      <div className="services-row">
        {services.map((service, index) => {
          const isActive = service.id === activeId
          const { intro, points } = splitDescription(service.description)

          return (
            <div
              key={service.id}
              className={`service ${isActive ? 'is-active' : ''}`}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setActiveId(service.id)
              }}
              onClick={() => {
                const phone = window.matchMedia('(max-width: 767px)').matches
                setActiveId((current) => (phone && current === service.id ? null : service.id))
              }}
            >
              <div className="service-inner">
                <span className="service-number">{String(index + 1).padStart(2, '0')}</span>

                <h3>
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={`${service.id}-details`}
                    onFocus={(event) => {
                      // Keyboard focus only: a tap also focuses, and is handled by the click
                      if (event.target.matches(':focus-visible')) setActiveId(service.id)
                    }}
                  >
                    {service.title}
                  </button>
                </h3>

                <div className="service-details" id={`${service.id}-details`}>
                  <div className="service-clip">
                    <div className="service-content">
                      <p>{intro}</p>
                      <ul>
                        {points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <style jsx>{`
        .services {
          --line: rgba(255, 255, 255, 0.12);
          --title: #f8f8f6;
          --body: rgba(248, 248, 246, 0.68);
          --muted: rgba(248, 248, 246, 0.45);
          --accent: #c8ff5c;
        }

        .services.is-light {
          --line: rgba(30, 62, 8, 0.18);
          --title: #14260a;
          --body: #37492b;
          --muted: #55664a;
          --accent: #4a7511;
        }

        .services-heading {
          padding-bottom: 28px;
          border-bottom: 1px solid var(--line);
          color: var(--title);
        }

        .services-row {
          /* Lets the text be sized from the row, so it never re-wraps mid-animation */
          container-type: inline-size;
          display: flex;
          padding-top: clamp(32px, 6vw, 72px);
        }

        .service {
          --pad: clamp(18px, 2.6vw, 36px);
          flex: 1 1 0%;
          min-width: 0;
          overflow: hidden;
          cursor: pointer;
          transition: flex-grow 600ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .service + .service {
          border-left: 1px solid var(--line);
        }

        .service.is-active {
          flex-grow: 2.4;
        }

        .service-inner {
          min-height: 460px;
          padding: 32px var(--pad);
        }

        .service-number {
          display: block;
          margin-bottom: clamp(36px, 5vw, 64px);
          color: var(--muted);
          font-size: 18px;
          transition: color 300ms ease;
        }

        .service.is-active .service-number {
          color: var(--accent);
        }

        h3 {
          /* Width of a closed column (1 of 4.4 shares) */
          width: calc(100cqw / 4.4 - 2 * var(--pad));
          min-height: 2.3em;
          margin: 0 0 28px;
          color: var(--title);
          font-size: clamp(19px, 2.2vw, 30px);
          font-weight: 600;
          line-height: 1.15;
        }

        h3 button {
          padding: 0;
          border: 0;
          background: none;
          color: inherit;
          font: inherit;
          text-align: left;
          cursor: pointer;
        }

        h3 button:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 6px;
        }

        .service-content {
          /* Width of the open column (2.4 of 4.4 shares) */
          width: calc(100cqw * 2.4 / 4.4 - 2 * var(--pad));
          visibility: hidden;
          opacity: 0;
          color: var(--body);
          font-size: 15px;
          line-height: 1.65;
          transition: opacity 200ms ease, visibility 0s linear 200ms;
        }

        .service.is-active .service-content {
          visibility: visible;
          opacity: 1;
          transition: opacity 400ms ease 200ms, visibility 0s linear 200ms;
        }

        .service-content p {
          margin: 0 0 18px;
          color: var(--title);
          font-size: 16px;
        }

        .service-content ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .service-content li {
          position: relative;
          margin-bottom: 8px;
          padding-left: 18px;
        }

        .service-content li::before {
          content: '';
          position: absolute;
          top: 0.75em;
          left: 0;
          width: 6px;
          height: 1.5px;
          background: var(--accent);
        }

        @media (max-width: 767px) {
          .services-heading {
            padding-bottom: 18px;
          }

          .services-row {
            flex-direction: column;
            padding-top: 0;
          }

          .service {
            flex: none;
          }

          .service + .service {
            border-left: 0;
          }

          .service {
            border-bottom: 1px solid var(--line);
          }

          .service-inner {
            display: grid;
            grid-template-columns: 34px minmax(0, 1fr);
            align-items: center;
            min-height: 0;
            padding: 6px 0;
          }

          .service-number {
            margin: 0;
            font-size: 13px;
          }

          h3 {
            width: auto;
            min-height: 0;
            margin: 0;
            font-size: 19px;
          }

          h3 button {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            width: 100%;
            min-height: 52px;
          }

          h3 button::after {
            content: '+';
            color: var(--accent);
            font-size: 24px;
            font-weight: 400;
          }

          h3 button[aria-expanded='true']::after {
            content: '−';
          }

          .service-details {
            grid-column: 1 / -1;
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows 450ms cubic-bezier(0.22, 1, 0.36, 1);
          }

          .service.is-active .service-details {
            grid-template-rows: 1fr;
          }

          .service-clip {
            min-height: 0;
            overflow: hidden;
          }

          .service-content {
            width: auto;
            padding: 8px 0 14px;
            font-size: 13.5px;
          }

          .service-content p {
            font-size: 14.5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .service,
          .service-details,
          .service-content,
          .service.is-active .service-content {
            transition: none;
          }
        }
      `}</style>
    </div>
  )
}
