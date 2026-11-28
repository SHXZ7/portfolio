import { useEffect, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'

// The IBM syllabus on phones: a bottom sheet with every course in one compact, scrolling list
export default function SyllabusSheet({ phases, courses, theme = 'dark', onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current.focus({ preventScroll: true })
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      opener?.focus?.({ preventScroll: true })
    }
    // Runs once per opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`syllabus md:hidden ${theme === 'dark' ? 'is-dark' : 'is-light'}`} onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="syllabus-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <img src="/ibm/ibm.png" alt="" />
          <div>
            <p id="syllabus-title">Generative AI Engineering</p>
            <small>IBM · {courses.length} courses · 180+ hours · Completed</small>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close syllabus">
            <X size={20} />
          </button>
        </header>

        {/* data-lenis-prevent lets this list scroll while the page behind stays still */}
        <div className="list" data-lenis-prevent>
          {phases.map((phase) => (
            <section key={phase.id}>
              <p className="phase">
                <span>{String(phase.id).padStart(2, '0')}</span>
                {phase.title.replace(/^Phase \d+:\s*/, '')}
              </p>
              <ul>
                {courses
                  .filter((course) => phase.courses.includes(course.id))
                  .map((course) => (
                    <li key={course.id}>
                      <a href={course.certificateUrl} target="_blank" rel="noopener noreferrer">
                        <span className="number">{String(course.id).padStart(2, '0')}</span>
                        <span className="name">{course.name}</span>
                        <span className="hours">{course.duration.replace(' hours', 'h')}</span>
                        <ArrowUpRight className="arrow" size={15} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>

        <footer>
          <a href="/ibm/main cert.pdf" target="_blank" rel="noopener noreferrer">
            View full certificate <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </footer>
      </div>

      <style jsx>{`
        .syllabus {
          --sheet: #0d1605;
          --bar: #111c08;
          --line: rgba(255, 255, 255, 0.1);
          --text: #ffffff;
          --muted: rgba(255, 255, 255, 0.55);
          --accent: #c8ff5c;
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: flex-end;
          background: rgba(0, 0, 0, 0.72);
          animation: dim 200ms ease both;
          /* A swipe on the dimmed area must not scroll the page */
          touch-action: none;
        }

        .syllabus.is-light {
          --sheet: #f7fbef;
          --bar: #eef6de;
          --line: rgba(30, 62, 8, 0.15);
          --text: #14260a;
          --muted: #55664a;
          --accent: #4a7511;
          background: rgba(14, 28, 4, 0.5);
        }

        /* Tailwind's md:hidden is overridden by the display rule above */
        @media (min-width: 768px) {
          .syllabus {
            display: none;
          }
        }

        .sheet {
          display: flex;
          flex-direction: column;
          width: 100%;
          max-height: 88vh;
          max-height: 88svh;
          overflow: hidden;
          border-top: 1px solid var(--line);
          border-radius: 22px 22px 0 0;
          background: var(--sheet);
          color: var(--text);
          animation: rise 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 10px 10px 16px;
          border-bottom: 1px solid var(--line);
          background: var(--bar);
        }

        header img {
          width: 36px;
          height: 36px;
          padding: 5px;
          border-radius: 9px;
          background: #ffffff;
          object-fit: contain;
        }

        header div {
          flex: 1;
          min-width: 0;
        }

        header p {
          margin: 0;
          font-size: 15.5px;
          font-weight: 700;
          line-height: 1.25;
        }

        header small {
          display: block;
          margin-top: 2px;
          color: var(--muted);
          font-size: 11.5px;
        }

        header button {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: 1px solid var(--line);
          border-radius: 50%;
          background: none;
          color: inherit;
        }

        .list {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
          touch-action: pan-y;
          -webkit-overflow-scrolling: touch;
        }

        /* Each phase title stays at the top while its courses scroll under it */
        .phase {
          position: sticky;
          top: 0;
          z-index: 1;
          display: flex;
          gap: 10px;
          margin: 0;
          padding: 8px 16px 6px;
          background: var(--sheet);
          color: var(--accent);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        li a {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 44px;
          padding: 6px 16px;
          border-bottom: 1px solid var(--line);
          color: inherit;
        }

        li a:active {
          background: var(--bar);
        }

        .number {
          width: 20px;
          flex-shrink: 0;
          color: var(--muted);
          font-size: 11.5px;
          font-weight: 600;
        }

        .name {
          flex: 1;
          min-width: 0;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.3;
        }

        .hours {
          flex-shrink: 0;
          color: var(--muted);
          font-size: 11.5px;
          font-variant-numeric: tabular-nums;
        }

        li :global(.arrow) {
          flex-shrink: 0;
          color: var(--accent);
        }

        footer {
          padding: 8px 16px;
          padding-bottom: max(10px, env(safe-area-inset-bottom));
          border-top: 1px solid var(--line);
          background: var(--bar);
        }

        footer a {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 44px;
          border-radius: 999px;
          background: #c8ff5c;
          color: #0a1200;
          font-size: 14px;
          font-weight: 700;
        }

        @media (max-width: 360px) {
          header p {
            font-size: 14px;
          }

          header small {
            font-size: 10.5px;
          }

          li a {
            gap: 8px;
            padding: 6px 12px;
          }

          .name {
            font-size: 12px;
          }
        }

        @keyframes dim {
          from {
            opacity: 0;
          }
        }

        @keyframes rise {
          from {
            transform: translateY(100%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .syllabus,
          .sheet {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}
