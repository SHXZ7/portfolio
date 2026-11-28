import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Github } from 'lucide-react'
import { createCurvedRenderer } from './curvedRenderer'

const TRAVEL = 0.7 // screens of scrolling from one project to the next
const smooth = (t) => t * t * (3 - 2 * t)
const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const pad = (number) => String(number).padStart(2, '0')
// A smaller copy of each cover from Next's image service
const sized = (src) => `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=80`

/*
 * The phone view of the projects: one pinned screen where scrolling down, or
 * swiping sideways, moves a curved row of images from right to left.
 */
export default function ProjectShowcase({ projects, onOpen, onUnsupported }) {
  const rootRef = useRef(null)
  const viewRef = useRef(null)
  const canvasRef = useRef(null)
  const fillRef = useRef(null)
  const controls = useRef({})
  const [active, setActive] = useState(0)
  const project = projects[active]
  const last = projects.length - 1

  useEffect(() => {
    const root = rootRef.current
    const view = viewRef.current
    const canvas = canvasRef.current
    let renderer
    try {
      renderer = createCurvedRenderer(canvas, projects.map((item) => sized(item.previewImage || item.image)))
    } catch (error) {
      onUnsupported()
      return
    }

    let layout
    let shown = null // position on screen, which eases towards the scroll position
    let index = 0
    let frame = 0
    let stamp = 0
    let visible = false
    let loaded = false
    let alive = true

    const distance = () => view.offsetHeight * TRAVEL
    // 0 for the first project, up to `last`, following the page scroll evenly
    const scrolled = () => clamp(-root.getBoundingClientRect().top / distance(), 0, last)
    // Lingers on each project and moves quickly between them
    const eased = (raw) => Math.floor(raw) + smooth(raw - Math.floor(raw))

    const jump = (raw, glide) => {
      const y = root.getBoundingClientRect().top + window.scrollY + raw * distance()
      if (window.lenis) window.lenis.scrollTo(y, glide ? { duration: 0.55 } : { immediate: true })
      else window.scrollTo({ top: y, behavior: glide ? 'smooth' : 'auto' })
    }

    const render = (now) => {
      frame = 0
      if (!visible || !loaded) return
      const target = eased(scrolled())
      const before = shown ?? target
      const frames = stamp ? Math.min(4, (now - stamp) / 16.7) : 1 // time passed, in 60Hz frames
      stamp = now
      shown = Math.abs(target - before) < 0.001 ? target : before + (target - before) * (1 - 0.8 ** frames)

      const between = Math.abs(shown - Math.round(shown)) * 2 // 0 settled, 1 half way
      const speed = frames ? (shown - before) / frames : 0
      renderer.draw(shown, 0.1 + 0.75 * smooth(between), clamp(speed * 70, -7, 7))

      fillRef.current.style.transform = `scaleX(${(shown + 1) / projects.length})`
      const nearest = Math.round(shown)
      if (nearest !== index) {
        index = nearest
        setActive(nearest)
      }
      if (shown !== target || speed !== 0) frame = requestAnimationFrame(render)
      else stamp = 0
    }
    const start = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }

    const resize = () => {
      const width = view.offsetWidth
      const height = view.offsetHeight
      const cardWidth = Math.min(width * 0.8, height * 0.62)
      layout = { width, height, cardWidth, cardHeight: cardWidth / 1.555, pitch: cardWidth + width * 0.05, middle: height * 0.5 }
      renderer.resize(layout)
      start()
    }

    // ── Settling on the nearest project once scrolling stops ──
    let touching = false
    let settleTimer = 0
    let lastRaw = 0
    let heading = 1
    const settle = () => {
      const raw = scrolled()
      if (touching || raw <= 0.001 || raw >= last - 0.001) return
      const part = raw - Math.floor(raw)
      // A fifth of the way is enough to carry on in the direction of travel
      const goal = heading > 0 ? Math.floor(raw) + (part > 0.2 ? 1 : 0) : Math.floor(raw) + (part < 0.8 ? 0 : 1)
      if (Math.abs(goal - raw) > 0.01) jump(goal, true)
    }
    const handleScroll = () => {
      start()
      const raw = scrolled()
      if (Math.abs(raw - lastRaw) > 0.002) heading = raw > lastRaw ? 1 : -1
      lastRaw = raw
      clearTimeout(settleTimer)
      settleTimer = setTimeout(settle, 170)
    }
    const handleTouchStart = () => {
      touching = true
      clearTimeout(settleTimer)
    }
    const handleTouchEnd = () => {
      touching = false
      clearTimeout(settleTimer)
      settleTimer = setTimeout(settle, 170)
    }

    // ── Sideways swipes, and taps on the middle image ──
    let drag = null
    let swiped = false
    const down = (event) => {
      swiped = false
      if (event.target.closest('a, button')) return
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, from: scrolled(), axis: null }
    }
    const move = (event) => {
      if (!drag || event.pointerId !== drag.id) return
      const dx = event.clientX - drag.x
      const dy = event.clientY - drag.y
      if (!drag.axis && Math.hypot(dx, dy) > 8) {
        drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (drag.axis === 'x') view.setPointerCapture(drag.id)
      }
      if (drag.axis) swiped = true
      if (drag.axis === 'x') jump(clamp(drag.from - dx / layout.pitch, 0, last), false)
    }
    const up = (event) => {
      if (!drag || event.pointerId !== drag.id) return
      const { axis, from, x } = drag
      drag = null
      if (axis === 'x') {
        const dx = event.clientX - x
        const origin = Math.round(from)
        const goal = Math.abs(dx) > 36 ? origin + (dx < 0 ? 1 : -1) : origin
        clearTimeout(settleTimer)
        jump(clamp(goal, 0, last), true)
      }
    }
    const tap = (event) => {
      if (swiped || event.target.closest('a, button')) return
      const box = view.getBoundingClientRect()
      const offX = Math.abs(event.clientX - box.left - layout.width / 2)
      const offY = Math.abs(event.clientY - box.top - layout.middle)
      if (offX < layout.cardWidth / 2 && offY < layout.cardHeight / 2) onOpen(projects[index])
    }
    const cancel = () => {
      drag = null
    }

    controls.current.show = (next) => jump(next, true)

    const lost = (event) => {
      event.preventDefault()
      onUnsupported()
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    observer.observe(root)
    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(view)
    resize()

    renderer.ready.then(
      () => {
        if (!alive) return
        loaded = true
        canvas.classList.add('is-ready')
        start()
      },
      () => alive && onUnsupported()
    )

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true })
    view.addEventListener('pointerdown', down)
    view.addEventListener('pointermove', move)
    view.addEventListener('pointerup', up)
    view.addEventListener('pointercancel', cancel)
    view.addEventListener('click', tap)
    canvas.addEventListener('webglcontextlost', lost)

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      clearTimeout(settleTimer)
      observer.disconnect()
      sizeObserver.disconnect()
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('touchcancel', handleTouchEnd)
      view.removeEventListener('pointerdown', down)
      view.removeEventListener('pointermove', move)
      view.removeEventListener('pointerup', up)
      view.removeEventListener('pointercancel', cancel)
      view.removeEventListener('click', tap)
      canvas.removeEventListener('webglcontextlost', lost)
    }
  }, [projects, onOpen, onUnsupported, last])

  const hasGitHub = project.github && project.github !== '#'

  return (
    <div ref={rootRef} className="showcase" style={{ '--screens': 1 + last * TRAVEL }}>
      <div ref={viewRef} className="view">
        <canvas ref={canvasRef} aria-hidden="true" />

        {/* Keyed, so each new project's name slides in */}
        <div className="title" key={project.slug || project.title}>
          <h3
            className={project.title.length > 12 ? 'is-long' : undefined}
            style={{ '--letters': Math.max(...project.title.split(' ').map((word) => word.length)) }}
          >
            {project.title}
          </h3>
          <p>{project.tags.join(' / ')}</p>
        </div>

        <div className="foot">
          <p className="count" aria-live="polite">
            {pad(active + 1)}<span>/{pad(projects.length)}</span>
          </p>
          <div className="track">
            <i ref={fillRef} />
          </div>
          <div className="actions">
            <button type="button" className="details" onClick={() => onOpen(project)} aria-haspopup="dialog">
              View details
            </button>
            {project.live && (
              <a href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} demo`}>
                <ArrowUpRight size={19} />
              </a>
            )}
            {hasGitHub && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} on GitHub`}>
                <Github size={18} />
              </a>
            )}
          </div>
        </div>

        {/* A plain list for screen readers and keyboards */}
        <ul className="sr-only">
          {projects.map((item, position) => (
            <li key={item.title}>
              <button type="button" onFocus={() => controls.current.show?.(position)} onClick={() => onOpen(item)}>
                {item.title}: {item.subtitle}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .showcase {
          position: relative;
          height: calc(var(--screens) * 100vh);
          height: calc(var(--screens) * 100svh);
        }

        .view {
          position: sticky;
          top: 0;
          height: 100vh;
          height: 100svh;
          overflow: hidden;
          /* Up and down scrolls the page; sideways swipes come to the showcase */
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-touch-callout: none;
        }

        canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
          transition: opacity 500ms ease;
        }

        canvas.is-ready {
          opacity: 1;
        }

        .title {
          position: absolute;
          top: clamp(52px, 10svh, 92px);
          right: 20px;
          left: 20px;
          pointer-events: none;
          animation: slide-in 450ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        h3 {
          margin: 0;
          color: var(--text-main);
          font-family: var(--font-heading);
          font-size: min(clamp(38px, 11.5vw, 54px), calc((100vw - 40px) / (var(--letters) * 0.64)));
          font-weight: 700;
          line-height: 1.04;
          letter-spacing: -0.035em;
          overflow-wrap: break-word;
        }

        h3.is-long {
          font-size: min(clamp(30px, 9vw, 42px), calc((100vw - 40px) / (var(--letters) * 0.64)));
        }

        .title p {
          margin: 10px 0 0;
          color: var(--text-muted);
          font-size: 15px;
          font-weight: 600;
        }

        .foot {
          position: absolute;
          right: 20px;
          bottom: max(18px, env(safe-area-inset-bottom));
          left: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .count {
          margin: 0 0 12px;
          color: var(--text-main);
          font-size: 16px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
        }

        .count span {
          color: var(--text-soft);
        }

        .track {
          width: 128px;
          height: 2px;
          margin-bottom: 18px;
          overflow: hidden;
          border-radius: 2px;
          background: color-mix(in srgb, var(--text-main) 14%, transparent);
        }

        .track i {
          display: block;
          width: 100%;
          height: 100%;
          background: var(--brand);
          transform: scaleX(0);
          transform-origin: left;
        }

        .actions {
          display: flex;
          gap: 10px;
        }

        .actions button,
        .actions a {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 46px;
          height: 46px;
          border: 1px solid color-mix(in srgb, var(--text-main) 24%, transparent);
          border-radius: 999px;
          background: none;
          color: var(--text-main);
          -webkit-tap-highlight-color: transparent;
        }

        .actions .details {
          width: auto;
          padding: 0 26px;
          border-color: #c8ff5c;
          background: #c8ff5c;
          color: #0a1200;
          font-size: 14px;
          font-weight: 600;
        }

        .actions button:active,
        .actions a:active {
          transform: scale(0.95);
        }

        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
        }
      `}</style>
    </div>
  )
}
