import { useEffect, useRef } from 'react'

const LIFETIME = 420 // ms a point stays in the tail
const FOLLOW = 0.32 // how tightly the head follows the pointer (0–1, per 60fps frame)
const WIDTH = 7 // thickness at the head, in px
const LAYERS = 8 // overlapping layers that make the tail fade out

const COLOURS = {
  dark: '200, 255, 92', // #C8FF5C
  light: '95, 132, 32', // #5F8420
}

// A glowing green streak that trails the mouse or trackpad pointer
export default function CursorTrail() {
  const canvasRef = useRef(null)

  useEffect(() => {
    // Skip touch-only devices and people who asked for less motion
    const wanted = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!wanted.matches) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let colour = localStorage.getItem('theme') === 'light' ? COLOURS.light : COLOURS.dark
    let points = []
    let target = null
    let head = null
    let frame = 0
    let previous = 0
    let lastMove = 0

    const resize = () => {
      const scale = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * scale
      canvas.height = window.innerHeight * scale
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
    }

    // Outline of a path that tapers from a point at the tail to full width at the head
    const ribbon = (path, width) => {
      const left = []
      const right = []
      path.forEach((point, i) => {
        const before = path[Math.max(i - 1, 0)]
        const after = path[Math.min(i + 1, path.length - 1)]
        const length = Math.hypot(after.x - before.x, after.y - before.y) || 1
        const half = (width / 2) * (i / (path.length - 1))
        const nx = (-(after.y - before.y) / length) * half
        const ny = ((after.x - before.x) / length) * half
        left.push([point.x + nx, point.y + ny])
        right.push([point.x - nx, point.y - ny])
      })
      ctx.beginPath()
      left.concat(right.reverse()).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.closePath()
      ctx.fill()
    }

    const draw = (now) => {
      // Frame-rate independent easing, so it feels the same on 60Hz and 144Hz screens
      const elapsed = previous ? Math.min(now - previous, 64) : 16.7
      previous = now
      const ease = 1 - Math.pow(1 - FOLLOW, elapsed / 16.7)
      head.x += (target.x - head.x) * ease
      head.y += (target.y - head.y) * ease

      const moving = Math.hypot(target.x - head.x, target.y - head.y) > 0.5
      if (moving) points.push({ x: head.x, y: head.y, time: now })
      points = points.filter((point) => now - point.time < LIFETIME)

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      if (points.length > 1) {
        // Soft outer glow, then the brighter core
        ctx.fillStyle = `rgba(${colour}, 0.07)`
        ribbon(points, WIDTH * 4)
        ribbon(points, WIDTH * 2.2)

        ctx.fillStyle = `rgba(${colour}, 0.2)`
        for (let layer = 0; layer < LAYERS; layer++) {
          const part = points.slice(Math.floor((points.length * layer) / LAYERS))
          if (part.length > 1) ribbon(part, WIDTH)
        }

        const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, WIDTH * 3)
        glow.addColorStop(0, `rgba(${colour}, 0.85)`)
        glow.addColorStop(0.25, `rgba(${colour}, 0.35)`)
        glow.addColorStop(1, `rgba(${colour}, 0)`)
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(head.x, head.y, WIDTH * 3, 0, Math.PI * 2)
        ctx.fill()
      }

      // Stop drawing once the tail has faded, so an idle pointer costs nothing
      if (moving || points.length) {
        frame = requestAnimationFrame(draw)
      } else {
        frame = 0
        previous = 0
      }
    }

    const handleMove = (event) => {
      if (event.pointerType === 'touch') return
      target = { x: event.clientX, y: event.clientY }
      // After a pause, start from the pointer so no streak jumps in from its old position
      if (!head || event.timeStamp - lastMove > 200) head = { ...target }
      lastMove = event.timeStamp
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const handleTheme = (event) => {
      if (COLOURS[event.detail]) colour = COLOURS[event.detail]
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('theme-change', handleTheme)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('theme-change', handleTheme)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  )
}
