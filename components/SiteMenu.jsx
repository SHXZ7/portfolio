import { useEffect, useRef, useState } from 'react'
import CinematicThemeSwitcher from './CinematicThemeSwitcher'

// id: the section to jump to (null is the top of the page)
const ITEMS = [
  { label: 'Home', id: null },
  { label: 'About', id: 'about' },
  { label: 'Expertise', id: 'expertise' },
  { label: 'Experience', id: 'experience' },
  { label: 'Projects', id: 'projects' },
  { label: 'Achievements', id: 'achievements' },
  { label: 'Contact', id: 'contact' },
]

const LINKS = [
  { label: 'GitHub', href: 'https://github.com/SHXZ7' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mohammed-shaaz-098a1628b/' },
  { label: 'Email', href: 'mailto:shaazney123@gmail.com' },
]

// Floating menu button, and the full-screen menu that opens from it in a growing circle
export default function SiteMenu({ theme = 'dark', onThemeChange }) {
  const [open, setOpen] = useState(false)
  const [tucked, setTucked] = useState(false) // phones: out of the way while scrolling down
  const rootRef = useRef(null)
  const buttonRef = useRef(null)

  // On phones the button would cover text, so it hides on the way down and returns on the way up
  useEffect(() => {
    let last = window.scrollY
    const handleScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      setTucked(window.innerWidth < 768 && y > window.innerHeight * 0.6 && y > last)
      last = y
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    if (window.lenis) window.lenis.stop()
    else root.style.overflow = 'hidden'

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current.focus()
      }
      if (event.key !== 'Tab') return
      // Keep keyboard focus within the menu and its close button
      const items = rootRef.current.querySelectorAll('a[href], button, [role="switch"], input')
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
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
    }
  }, [open])

  // Jump while the menu still covers the page, so the circle closes onto the new section
  const goTo = (id) => {
    const target = id ? document.getElementById(id) : 0
    if (window.lenis) {
      window.lenis.start()
      // Sections have an 80px scroll margin for a top bar; there is none now
      window.lenis.scrollTo(target, { immediate: true, force: true, offset: id ? 80 : 0 })
    } else if (target) {
      target.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
    setOpen(false)
  }

  return (
    <div
      ref={rootRef}
      className={`site-menu ${theme === 'dark' ? 'is-dark' : 'is-light'} ${open ? 'is-open' : ''} ${tucked && !open ? 'is-tucked' : ''}`}
    >
      {/* On the front page only: it scrolls away with the top section */}
      <div className="home-theme">
        <CinematicThemeSwitcher theme={theme} onThemeChange={onThemeChange} />
      </div>

      <button
        ref={buttonRef}
        type="button"
        className="menu-button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="site-menu-panel"
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        <span />
        <span />
      </button>

      <div id="site-menu-panel" className="menu-panel" aria-hidden={!open}>
        <div className="menu-tools">
          <a className="menu-cv" href="/cv/shaaz.pdf" download="Mohammed_Shaaz_CV.pdf">
            Download CV
          </a>
        </div>

        <nav aria-label="Main">
          <ul>
            {ITEMS.map((item, index) => (
              <li key={item.label} style={{ '--i': index }}>
                <button type="button" onClick={() => goTo(item.id)}>
                  <small>{String(index + 1).padStart(2, '0')}</small>
                  <i />
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="menu-links">
          {LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
            >
              {label}
            </a>
          ))}
        </div>

        <p className="menu-signature" aria-hidden="true">
          Shaaz
        </p>
      </div>

      <style jsx>{`
        .site-menu {
          --top: 28px;
          --right: 40px;
          --size: 36px;
        }

        .site-menu.is-dark {
          --button: #c8ff5c;
          --button-line: #0a1200;
          --panel: #0f1a08;
          --text: #ffffff;
          --accent: #c8ff5c;
        }

        .site-menu.is-light {
          --button: #1f3306;
          --button-line: #e6f5c4;
          --panel: #edf6da;
          --text: #14220a;
          --accent: #4d6d19;
        }

        .home-theme {
          position: absolute;
          top: var(--top);
          right: calc(var(--right) + var(--size) + 16px);
          z-index: 40;
          display: flex;
          align-items: center;
          height: var(--size);
        }

        .menu-button {
          position: fixed;
          top: var(--top);
          right: var(--right);
          /* Above the page, below its pop-ups */
          z-index: 40;
          width: var(--size);
          height: var(--size);
          border: 0;
          border-radius: 3px;
          background: var(--button);
          cursor: pointer;
          transition: background-color 300ms ease, transform 200ms ease;
        }

        .menu-button:hover {
          transform: scale(1.06);
        }

        .menu-button:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 4px;
        }

        /* Closed: two equal lines */
        .menu-button span {
          position: absolute;
          left: 10px;
          width: 16px;
          height: 2px;
          background: var(--button-line);
          transition: all 350ms cubic-bezier(0.76, 0, 0.24, 1);
        }

        .menu-button span:nth-child(1) {
          top: 13.5px;
        }

        .menu-button span:nth-child(2) {
          top: 20.5px;
        }

        .is-open .menu-button {
          z-index: 1101;
        }

        .is-open .menu-button span {
          top: calc(var(--size) / 2 - 1px);
          left: 9px;
          width: 18px;
          transform: rotate(45deg);
        }

        .is-open .menu-button span:nth-child(2) {
          transform: rotate(-45deg);
        }

        .menu-panel {
          --origin: calc(100% - var(--right) - var(--size) / 2) calc(var(--top) + var(--size) / 2);
          position: fixed;
          inset: 0;
          z-index: 1100;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          padding: calc(var(--top) + var(--size) + 8px) clamp(24px, 7vw, 140px) 28px;
          background: var(--panel);
          color: var(--text);
          visibility: hidden;
          clip-path: circle(0 at var(--origin));
          transition: clip-path 750ms cubic-bezier(0.76, 0, 0.24, 1), visibility 0s linear 750ms;
        }

        .is-open .menu-panel {
          visibility: visible;
          clip-path: circle(150% at var(--origin));
          transition: clip-path 750ms cubic-bezier(0.76, 0, 0.24, 1);
        }

        .menu-tools {
          position: absolute;
          top: var(--top);
          right: calc(var(--right) + var(--size) + 18px);
          display: flex;
          align-items: center;
          gap: 18px;
          height: var(--size);
        }

        .menu-cv {
          color: var(--accent);
          font-size: 15px;
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 5px;
        }

        nav {
          display: flex;
          flex: 1;
          align-items: center;
        }

        ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        li {
          opacity: 0;
          transform: translateX(-48px);
          transition: opacity 200ms ease, transform 200ms ease;
        }

        .is-open li {
          opacity: 1;
          transform: none;
          transition: opacity 500ms ease calc(280ms + var(--i) * 55ms),
            transform 700ms cubic-bezier(0.22, 1, 0.36, 1) calc(280ms + var(--i) * 55ms);
        }

        li button {
          display: flex;
          align-items: center;
          padding: 0;
          border: 0;
          background: none;
          color: var(--text);
          text-align: left;
          cursor: pointer;
          transition: opacity 250ms ease;
        }

        /* The pointed-at item stays solid while the others step back */
        ul:hover button {
          opacity: 0.35;
        }

        ul:hover button:hover,
        li button:focus-visible {
          color: var(--accent);
          opacity: 1;
        }

        li button:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 4px;
        }

        small {
          color: var(--accent);
          width: 48px;
          font-size: 16px;
          font-weight: 600;
        }

        i {
          width: 90px;
          height: 1.5px;
          margin-right: 56px;
          background: var(--accent);
          transition: width 350ms ease, margin 350ms ease;
        }

        li button:hover i,
        li button:focus-visible i {
          width: 126px;
          margin-right: 20px;
        }

        li span {
          font-size: clamp(34px, min(6.4vw, 8.6vh), 92px);
          font-weight: 700;
          line-height: 1.08;
          letter-spacing: -0.03em;
        }

        .menu-links {
          display: flex;
          gap: 28px;
        }

        .menu-links a {
          color: var(--text);
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .menu-links a:hover {
          text-decoration: underline;
          text-underline-offset: 5px;
        }

        .menu-signature {
          position: absolute;
          right: clamp(24px, 6vw, 110px);
          bottom: 52px;
          margin: 0;
          color: var(--accent);
          font-family: 'Mr Dafoe', cursive;
          font-size: clamp(64px, 9vw, 150px);
          line-height: 1;
          transform: rotate(-8deg);
          pointer-events: none;
        }

        @media (max-width: 767px) {
          .menu-button {
            transition: translate 250ms ease, opacity 250ms ease;
          }

          .site-menu.is-tucked .menu-button:not(:focus-visible) {
            translate: 0 -64px;
            opacity: 0;
            pointer-events: none;
          }

          .home-theme {
            display: none;
          }

          .site-menu {
            --top: 16px;
            --right: 16px;
            --size: 32px;
          }

          .menu-button span {
            left: 9px;
            width: 14px;
          }

          .menu-button span:nth-child(1) {
            top: 12px;
          }

          .menu-button span:nth-child(2) {
            top: 18px;
          }

          .is-open .menu-button span {
            left: 8px;
            width: 16px;
          }

          .menu-tools {
            gap: 12px;
          }

          .menu-cv {
            font-size: 13px;
          }

          small {
            width: 32px;
            font-size: 12px;
          }

          i {
            width: 28px;
            margin-right: 16px;
          }

          li button:hover i,
          li button:focus-visible i {
            width: 36px;
            margin-right: 8px;
          }

          li span {
            line-height: 1.35;
          }

          .menu-signature {
            bottom: 64px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .menu-panel,
          .is-open .menu-panel,
          li,
          .is-open li {
            transition: none;
          }
        }
      `}</style>
    </div>
  )
}
