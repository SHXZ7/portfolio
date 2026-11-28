import { useEffect, useRef } from 'react'

/*
 * Rises and fades its content into place as it scrolls up the screen, and
 * reverses on the way back. The styles are in globals.css: the browser drives
 * the animation itself, so it adds no JavaScript work while scrolling.
 */
export default function ScrollIn({ children }) {
  const ref = useRef(null)

  // Browsers without scroll-driven animations play it once as the block appears
  useEffect(() => {
    if (window.CSS?.supports('animation-timeline: view()')) return
    const box = ref.current
    box.classList.add('is-waiting')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        box.classList.remove('is-waiting')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -12% 0px' }
    )
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  // The outer box stays still so the scroll position is measured accurately
  return (
    <div ref={ref} className="scroll-in">
      <div>{children}</div>
    </div>
  )
}
