import { useEffect } from 'react'

// Bold headings that light up under the pointer
const HEADINGS = 'h1, h2, h3, .experience-role h4, .experience-year, .stats-value'
const LIME = '#c8ff5c' // on light text
const MOSS = '#5f8420' // on dark text, where lime would be hard to read
const BLEED = 0.16 // em of extra paint area, so tall and hanging letters are not cut off

// The elements inside a heading that actually hold its text
function textParts(heading) {
  return [heading, ...heading.querySelectorAll('*')].filter((element) =>
    [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())
  )
}

function colourFor(textColour) {
  const [r, g, b] = textColour.match(/[\d.]+/g).map(Number)
  return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? LIME : MOSS
}

// Paints green over the part of a heading the pointer is passing across (styles in globals.css)
export default function HeadingGlow() {
  useEffect(() => {
    let heading = null
    let parts = [] // { element, original inline spacing }
    let pointer = null
    let frame = 0

    const clear = () => {
      parts.forEach(({ element, spacing }) => {
        element.classList.remove('heading-glow')
        Object.assign(element.style, spacing)
      })
      parts = []
      heading = null
    }

    const light = (next) => {
      clear()
      heading = next
      parts = textParts(next).map((element) => {
        const style = getComputedStyle(element)
        const bleed = parseFloat(style.fontSize) * BLEED
        const { paddingTop, paddingBottom, marginTop, marginBottom } = element.style
        element.style.setProperty('--glow-base', style.color)
        element.style.setProperty('--glow-colour', colourFor(style.color))
        // Extra padding, cancelled by negative margin, so nothing on the page moves
        const top = parseFloat(style.marginTop) - bleed
        const bottom = parseFloat(style.marginBottom) - bleed
        element.style.paddingTop = `${parseFloat(style.paddingTop) + bleed}px`
        element.style.paddingBottom = `${parseFloat(style.paddingBottom) + bleed}px`
        element.style.marginTop = `${top}px`
        element.style.marginBottom = `${bottom}px`
        return { element, spacing: { paddingTop, paddingBottom, marginTop, marginBottom } }
      })
      parts.forEach(({ element }) => element.classList.add('heading-glow'))
    }

    const update = () => {
      frame = 0
      // The pointer may have left the window since this frame was requested
      if (!pointer) return
      const under = document.elementFromPoint(pointer.x, pointer.y)?.closest(HEADINGS) || null
      if (under !== heading) {
        if (under) light(under)
        else clear()
      }
      parts.forEach(({ element }) => {
        const box = element.getBoundingClientRect()
        element.style.setProperty('--glow-x', `${pointer.x - box.left}px`)
        element.style.setProperty('--glow-y', `${pointer.y - box.top}px`)
      })
    }

    const schedule = () => {
      if (pointer && !frame) frame = requestAnimationFrame(update)
    }
    const handleMove = (event) => {
      if (event.pointerType === 'touch') return
      pointer = { x: event.clientX, y: event.clientY }
      schedule()
    }
    const handleLeave = () => {
      cancelAnimationFrame(frame)
      frame = 0
      pointer = null
      clear()
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    // Scrolling can bring a heading under a resting pointer
    window.addEventListener('scroll', schedule, { passive: true })
    document.documentElement.addEventListener('pointerleave', handleLeave)
    return () => {
      cancelAnimationFrame(frame)
      clear()
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('scroll', schedule)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
    }
  }, [])

  return null
}
