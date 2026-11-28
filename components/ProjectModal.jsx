import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { ArrowUpRight, Github, X } from 'lucide-react'

const HIGHLIGHT_COUNT = 4

// Project details shown over the page. Closes with the button, Escape or a click outside.
export default function ProjectModal({ project, theme = 'dark', onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const opener = document.activeElement
    const root = document.documentElement

    // Hold the page still while the details are open
    if (window.lenis) window.lenis.stop()
    else root.style.overflow = 'hidden'
    dialogRef.current.focus({ preventScroll: true })

    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      // Keep keyboard focus inside the pop-up
      // Only what is on screen: one of the two rows of links is hidden at any size
      const items = [...dialogRef.current.querySelectorAll('a[href], button')].filter((item) => item.offsetParent)
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && [first, dialogRef.current].includes(document.activeElement)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKey)

    return () => {
      window.removeEventListener('keydown', handleKey)
      if (window.lenis) window.lenis.start()
      else root.style.overflow = ''
      opener?.focus?.({ preventScroll: true })
    }
  }, [onClose])

  const highlights = (project.whatsIncluded || []).slice(0, HIGHLIGHT_COUNT).map((item) => {
    const [name, ...rest] = item.split(' — ')
    return { name, text: rest.join(' — ') }
  })
  const hasGitHub = project.github && project.github !== '#'
  // Shown beside the description on wide screens, and pinned to the bottom on phones.
  // Styled with :global because elements built outside the returned markup get no scoped class.
  const links = (project.live || hasGitHub) && (
    <div className="modal-links">
      {project.live && (
        <a className="is-primary" href={project.live} target="_blank" rel="noopener noreferrer">
          Live demo <ArrowUpRight size={16} />
        </a>
      )}
      {hasGitHub && (
        <a href={project.github} target="_blank" rel="noopener noreferrer">
          <Github size={16} /> GitHub
        </a>
      )}
    </div>
  )

  // Rendered on <body> so the cards' sticky and animated wrappers cannot clip it
  return createPortal(
    <div
      className={`modal-backdrop ${theme === 'dark' ? 'is-dark' : 'is-light'}`}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        tabIndex={-1}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <div className="modal-scroll" data-lenis-prevent>
          <div className="modal-top">
            <div className="modal-image">
              <Image
                src={project.image}
                alt={`${project.title} preview`}
                width={1600}
                height={1029}
                sizes="(max-width: 820px) 94vw, 560px"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>

            <div className="modal-intro">
              <p className="modal-tags">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </p>
              <h3 id="project-modal-title">{project.title}</h3>
              <p className="modal-subtitle">{project.subtitle}</p>
              <p className="modal-description">{project.description}</p>

              {links}
            </div>
          </div>

          {highlights.length > 0 && (
            <>
              <h4>Highlights</h4>
              <ul className="modal-highlights">
                {highlights.map(({ name, text }, index) => (
                  <li key={name}>
                    <small>{String(index + 1).padStart(2, '0')}</small>
                    <strong>{name}</strong>
                    {text && <span>{text}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}

          <h4>Built with</h4>
          <ul className="modal-stack">
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </div>

        {links && <div className="modal-foot">{links}</div>}
      </div>

      <style jsx>{`
        .modal-backdrop {
          --surface: #0a1006;
          --raised: rgba(255, 255, 255, 0.035);
          --line: rgba(255, 255, 255, 0.12);
          --title: #ffffff;
          --text: rgba(255, 255, 255, 0.7);
          --accent: #c8ff5c;
          --accent-text: #c8ff5c;
          --on-accent: #0a1200;
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: rgba(0, 0, 0, 0.78);
          animation: modal-fade 220ms ease both;
        }

        .modal-backdrop.is-light {
          --surface: #ffffff;
          --raised: #eff6e1;
          --line: rgba(30, 62, 8, 0.14);
          --title: #14260a;
          --text: #55664a;
          --accent: #4a7511;
          --accent-text: #4a7511;
          --on-accent: #ffffff;
          background: rgba(14, 28, 4, 0.55);
        }

        .modal {
          position: relative;
          display: flex;
          flex-direction: column;
          width: min(1080px, 100%);
          max-height: min(880px, calc(100dvh - 48px));
          overflow: hidden;
          border: 1px solid var(--line);
          border-radius: 24px;
          background: var(--surface);
          box-shadow: 0 40px 100px rgba(0, 0, 0, 0.5);
          outline: none;
          animation: modal-rise 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes modal-fade {
          from {
            opacity: 0;
          }
        }

        @keyframes modal-rise {
          from {
            opacity: 0;
            transform: translateY(28px) scale(0.97);
          }
        }

        .modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: 1px solid var(--line);
          border-radius: 50%;
          background: var(--surface);
          color: var(--title);
          transition: border-color 200ms ease, color 200ms ease;
        }

        .modal-close:hover {
          border-color: var(--accent);
          color: var(--accent-text);
        }

        .modal-scroll {
          min-height: 0;
          overflow-y: auto;
          padding: 32px;
        }

        .modal-top {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
          gap: 32px;
          align-items: center;
        }

        .modal-image {
          overflow: hidden;
          border: 1px solid var(--line);
          border-radius: 16px;
        }

        .modal-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 0 0 14px;
        }

        .modal-tags span {
          padding: 4px 11px;
          border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
          border-radius: 999px;
          background: color-mix(in srgb, var(--accent) 10%, transparent);
          color: var(--accent-text);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        h3 {
          margin: 0;
          color: var(--title);
          font-size: clamp(30px, 3.4vw, 42px);
          font-weight: 700;
          line-height: 1.05;
          letter-spacing: -0.03em;
        }

        .modal-subtitle {
          margin: 10px 0 0;
          color: var(--title);
          font-size: 17px;
          font-weight: 600;
          line-height: 1.35;
        }

        .modal-description {
          margin: 14px 0 0;
          color: var(--text);
          font-size: 15px;
          line-height: 1.65;
        }

        .modal :global(.modal-links) {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 22px;
        }

        .modal :global(.modal-links a) {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 42px;
          padding: 0 20px;
          border: 1px solid var(--line);
          border-radius: 999px;
          color: var(--title);
          font-size: 14px;
          font-weight: 600;
          transition: border-color 200ms ease, transform 200ms ease;
        }

        .modal :global(.modal-links a.is-primary) {
          border-color: var(--accent);
          background: var(--accent);
          color: var(--on-accent);
        }

        .modal :global(.modal-links a:hover) {
          border-color: var(--accent);
          transform: translateY(-2px);
        }

        h4 {
          margin: 30px 0 14px;
          color: var(--accent-text);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }

        ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .modal-highlights {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }

        .modal-highlights li {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 18px;
          border: 1px solid var(--line);
          border-radius: 16px;
          background: var(--raised);
        }

        .modal-highlights small {
          color: var(--accent-text);
          font-size: 13px;
          font-weight: 600;
        }

        .modal-highlights strong {
          color: var(--title);
          font-size: 15px;
          font-weight: 600;
          line-height: 1.3;
        }

        .modal-highlights span {
          color: var(--text);
          font-size: 13px;
          line-height: 1.55;
        }

        .modal-stack {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .modal-stack li {
          padding: 7px 14px;
          border: 1px solid var(--line);
          border-radius: 999px;
          color: var(--text);
          font-size: 13px;
        }

        @media (max-width: 1000px) {
          .modal-highlights {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 820px) {
          .modal-backdrop {
            align-items: flex-end;
            padding: 0;
          }

          .modal {
            max-height: 92dvh;
            border-radius: 22px 22px 0 0;
          }

          .modal-scroll {
            padding: 64px 18px 28px;
          }

          .modal-top {
            grid-template-columns: minmax(0, 1fr);
            gap: 20px;
          }
        }

        @media (max-width: 520px) {
          .modal-highlights {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        .modal-foot {
          display: none;
        }

        @media (max-width: 767px) {
          .modal {
            max-height: 86vh;
            max-height: 86svh;
          }

          .modal-close {
            top: 10px;
            right: 10px;
            width: 36px;
            height: 36px;
          }

          .modal-scroll {
            padding: 0 16px 18px;
            overscroll-behavior: contain;
          }

          .modal-top {
            gap: 12px;
          }

          /* The picture runs edge to edge along the top of the sheet */
          .modal-image {
            margin: 0 -16px;
            border-width: 0 0 1px;
            border-radius: 0;
          }

          .modal-tags {
            gap: 6px;
            margin-bottom: 8px;
          }

          .modal-tags span {
            padding: 3px 9px;
            font-size: 9.5px;
          }

          h3 {
            font-size: 23px;
          }

          .modal-subtitle {
            margin-top: 4px;
            font-size: 13.5px;
          }

          .modal-description {
            margin-top: 8px;
            font-size: 13px;
            line-height: 1.55;
          }

          .modal-intro :global(.modal-links) {
            display: none;
          }

          h4 {
            margin: 18px 0 4px;
            font-size: 11px;
          }

          /* Highlights as a compact numbered list instead of large cards */
          .modal-highlights {
            display: block;
          }

          .modal-highlights li {
            display: grid;
            grid-template-columns: 26px minmax(0, 1fr);
            gap: 1px 6px;
            padding: 9px 0;
            border: 0;
            border-bottom: 1px solid var(--line);
            border-radius: 0;
            background: none;
          }

          .modal-highlights small {
            grid-row: span 2;
            font-size: 11.5px;
            line-height: 1.7;
          }

          .modal-highlights strong {
            font-size: 13.5px;
          }

          .modal-highlights span {
            font-size: 12.5px;
            line-height: 1.45;
          }

          .modal-stack {
            gap: 6px;
            padding-top: 6px;
          }

          .modal-stack li {
            padding: 4px 10px;
            font-size: 12px;
          }

          .modal-foot {
            display: block;
            padding: 10px 16px;
            padding-bottom: max(12px, env(safe-area-inset-bottom));
            border-top: 1px solid var(--line);
          }

          .modal-foot :global(.modal-links) {
            flex-wrap: nowrap;
            margin: 0;
          }

          .modal-foot :global(.modal-links a) {
            flex: 1;
            justify-content: center;
            height: 44px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .modal-backdrop,
          .modal {
            animation: none;
          }
        }
      `}</style>
    </div>,
    document.body
  )
}
