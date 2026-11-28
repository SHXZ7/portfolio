import { useEffect, useRef } from 'react'
import ScrollIn from './ScrollIn'
import { HeroHighlight } from './ui/hero-highlight'

// `mark` phrases are highlighted in green as the reveal passes over them
const COPY = [
  { text: "I'm an Electronics and Communication Engineering undergrad building production-grade systems across the " },
  { text: 'full stack', mark: true },
  { text: ' — from data pipelines and ' },
  { text: 'ML backends', mark: true },
  { text: ' to the interfaces on top. I specialize in ' },
  { text: 'AI engineering and data engineering', mark: true },
  { text: ' to design systems that ingest, process, and act on data intelligently. Currently shipping tools with ' },
  { text: 'Next.js, FastAPI, Python, and LLMs', mark: true },
  { text: '.' },
]

const GLOW = 9 // letters lit green at the leading edge

// Holds the About text on screen, lights it up letter by letter as the page scrolls,
// then fades it away before the next section arrives
export default function AboutReveal({ theme = 'dark' }) {
  const rootRef = useRef(null)
  const isDark = theme === 'dark'

  useEffect(() => {
    // With reduced motion the styles show the whole text straight away
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const root = rootRef.current
    const view = root.querySelector('.about-view')
    const letters = root.querySelectorAll('.about-letter')
    let reached = 0
    let shade = 1
    let pinned = false
    let frame = 0

    const update = () => {
      frame = 0
      const screen = window.innerHeight
      const { top, bottom, height } = root.getBoundingClientRect()

      // Gone by the time the block's end has risen to 60% of the way down the screen
      const opacity = pinned ? Math.min(1, Math.max(0, (bottom - screen * 0.6) / (screen * 0.4))) : 1
      if (opacity !== shade) {
        view.style.opacity = opacity
        shade = opacity
      }

      // Starts just before the text pins, and finishes a little before it is released
      const lead = screen * 0.35
      const distance = lead + Math.max(0, height - screen) * 0.85
      const progress = Math.min(1, Math.max(0, (lead - top) / distance))
      const next = Math.round(progress * (letters.length + GLOW))
      if (next === reached) return

      // Only the letters between the old and new positions can have changed
      const from = Math.max(0, Math.min(reached, next) - GLOW)
      const to = Math.min(letters.length, Math.max(reached, next))
      for (let i = from; i < to; i++) {
        letters[i].classList.toggle('is-lit', i < next)
        letters[i].classList.toggle('is-front', i < next && i >= next - GLOW)
      }
      reached = next
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    // Very short screens do not pin the text, so it must not fade while being read
    const measure = () => {
      pinned = getComputedStyle(view).position === 'sticky'
      schedule()
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <div ref={rootRef} className={`about-reveal ${isDark ? 'is-dark' : 'is-light'}`}>
      <div className="about-view">
        <ScrollIn>
          <div className="type-header">
            <h2 className={`type-title title-slash ${isDark ? 'text-white' : 'text-[#14260a]'}`}>
              About Me
            </h2>
          </div>

          <HeroHighlight containerClassName="bg-transparent dark:bg-transparent min-h-0 h-auto justify-start py-2">
            <p>
              {/* Screen readers get the sentence in one piece */}
              <span className="sr-only">{COPY.map((part) => part.text).join('')}</span>
              <span aria-hidden="true">
                {COPY.map((part) => (
                  <span key={part.text} className={part.mark ? 'about-mark' : 'about-plain'}>
                    {Array.from(part.text).map((letter, index) => (
                      <span key={index} className="about-letter">
                        {letter}
                      </span>
                    ))}
                  </span>
                ))}
              </span>
            </p>
          </HeroHighlight>
        </ScrollIn>
      </div>

      <style jsx>{`
        .about-reveal {
          --dim: rgba(255, 255, 255, 0.16);
          --lit: #ffffff;
          --front: #c8ff5c;
          --glow: rgba(200, 255, 92, 0.7);
          --mark: #c8ff5c;
          --mark-text: #0a1200;
          /* The extra height is the scrolling the reveal takes */
          height: 220vh;
          /* Holds the next section back until this text has faded */
          margin-bottom: 30vh;
        }

        .about-reveal.is-light {
          --dim: rgba(30, 62, 8, 0.18);
          --lit: #14260a;
          --front: #5c9415;
          --glow: rgba(142, 196, 56, 0.55);
          --mark: #c8ff5c;
          --mark-text: #0a1200;
        }

        .about-view {
          position: sticky;
          top: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          height: 100vh;
          height: 100svh;
        }

        p {
          max-width: 24em;
          margin: 0;
          font-size: clamp(23px, min(3.2vw, 5.2vh), 44px);
          font-weight: 600;
          line-height: 1.42;
          letter-spacing: -0.02em;
        }

        .about-letter {
          color: var(--dim);
          transition: color 300ms ease, background-color 300ms ease, box-shadow 300ms ease,
            text-shadow 300ms ease;
        }

        .about-letter.is-lit {
          color: var(--lit);
        }

        .about-letter.is-front {
          color: var(--front);
          text-shadow: 0 0 0.45em var(--glow);
        }

        .about-mark .about-letter.is-lit {
          color: var(--mark-text);
          background-color: var(--mark);
          /* Closes hairline gaps between neighbouring letters */
          box-shadow: 1px 0 0 var(--mark);
          text-shadow: none;
        }

        /* Rounded ends on each highlight, clear of any punctuation after it */
        .about-mark .about-letter:first-child {
          margin-left: -0.12em;
          padding-left: 0.12em;
          border-radius: 0.18em 0 0 0.18em;
        }

        .about-mark .about-letter:last-child {
          padding-right: 0.12em;
          border-radius: 0 0.18em 0.18em 0;
        }

        @media (max-width: 767px) {
          .about-reveal {
            height: 190vh;
            margin-bottom: 16vh;
          }
        }

        /* Screens too short to hold the whole text let it scroll normally */
        @media (max-height: 520px) {
          .about-reveal,
          .about-view {
            height: auto;
          }

          .about-reveal {
            margin-bottom: 0;
          }

          .about-view {
            position: static;
            padding: 80px 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .about-reveal,
          .about-view {
            height: auto;
          }

          .about-reveal {
            margin-bottom: 0;
          }

          .about-view {
            position: static;
            padding: 80px 0;
          }

          .about-letter {
            color: var(--lit);
          }

          .about-mark .about-letter {
            color: var(--mark-text);
            background-color: var(--mark);
            box-shadow: 1px 0 0 var(--mark);
          }
        }
      `}</style>
    </div>
  )
}
