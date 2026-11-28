import { useEffect, useRef } from 'react'

const DOTS = 2200

// A slowly turning knot made of dots. Decorative only.
export default function KnotGraphic({ colour }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let size = 0

    // Each dot sits at a fixed spot along a trefoil knot, scattered a little around it
    const dots = Array.from({ length: DOTS }, () => {
      const t = Math.random() * Math.PI * 2
      const spread = () => (Math.random() - 0.5) * 0.42
      return {
        x: Math.sin(t) + 2 * Math.sin(2 * t) + spread(),
        y: Math.cos(t) - 2 * Math.cos(2 * t) + spread(),
        z: -Math.sin(3 * t) + spread(),
        t,
      }
    })

    const draw = (now) => {
      const turn = now * 0.00035
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
      const [tiltCos, tiltSin] = [Math.cos(0.45), Math.sin(0.45)]
      ctx.clearRect(0, 0, size, size)
      ctx.fillStyle = colour

      for (const dot of dots) {
        const x = dot.x * cos + dot.z * sin
        const depth = dot.z * cos - dot.x * sin
        const y = dot.y * tiltCos - depth * tiltSin
        const z = dot.y * tiltSin + depth * tiltCos
        const near = (z + 3.6) / 7.2 // 0 at the back, 1 at the front
        // A brighter stretch travels round the loop
        const glow = Math.pow((Math.cos(dot.t - now * 0.0012) + 1) / 2, 6)
        ctx.globalAlpha = Math.min(1, 0.12 + near * 0.55 + glow * 0.4)
        const radius = 0.7 + near * 1.1
        ctx.fillRect(size / 2 + x * size * 0.14, size / 2 + y * size * 0.14, radius, radius)
      }

      if (!still) frame = requestAnimationFrame(draw)
    }

    const resize = () => {
      const scale = window.devicePixelRatio || 1
      size = canvas.offsetWidth
      canvas.width = size * scale
      canvas.height = size * scale
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      if (still) draw(0)
    }

    // Only animate while on screen
    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame)
      if (entries[entries.length - 1].isIntersecting) frame = requestAnimationFrame(draw)
    })

    resize()
    observer.observe(canvas)
    window.addEventListener('resize', resize)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [colour])

  return <canvas ref={canvasRef} aria-hidden="true" style={{ width: '100%', aspectRatio: '1 / 1', display: 'block' }} />
}
