import { useEffect, useRef, useState } from 'react'

const SIZE = 900 // drawing size; CSS scales it to the space available
const CENTRE = { x: 450, y: 465 }
const RADIUS = 400
// A smaller copy of the photo from Next's image service
const PHOTO = '/_next/image?url=%2FIMG_2213.PNG&w=828&q=80'

// Bell-shaped random number, so dots crowd the rim and thin out around it
const spread = () => Math.abs(Math.random() + Math.random() + Math.random() - 1.5)

function drawHalo(canvas, colour) {
  const pen = canvas.getContext('2d')
  pen.clearRect(0, 0, SIZE, SIZE)
  pen.fillStyle = colour

  const dot = (angle, radius, size, alpha) => {
    pen.globalAlpha = alpha
    pen.fillRect(CENTRE.x + Math.cos(angle) * radius, CENTRE.y + Math.sin(angle) * radius, size, size)
  }

  // The grainy rim, brighter on one side so that turning it is visible
  for (let i = 0; i < 14000; i++) {
    const angle = Math.random() * Math.PI * 2
    const depth = spread()
    const light = 0.6 + 0.4 * Math.cos(angle + 0.7)
    const stray = Math.random() < 0.05 ? Math.random() * 34 : 0
    dot(angle, RADIUS - depth * 52 + stray, Math.random() < 0.12 ? 3.6 : 2.4, light * (1 - Math.min(depth, 1) * 0.65))
  }

  // A faint dusting inside, so the figure stands out from the page
  for (let i = 0; i < 6000; i++) {
    const reach = Math.sqrt(Math.random()) * 0.95
    dot(Math.random() * Math.PI * 2, reach * RADIUS, 2.4, 0.06 + 0.3 * reach ** 3)
  }
}

// A black and white portrait inside a slowly turning halo of grain, for the phone front page
export default function HaloPortrait({ theme = 'dark' }) {
  const haloRef = useRef(null)
  const photoRef = useRef(null)
  const [onPhone, setOnPhone] = useState(false)

  // Wider screens never show this, so they skip the download and the drawing
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setOnPhone(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (onPhone) drawHalo(haloRef.current, theme === 'dark' ? '#c8ff5c' : '#4a7511')
  }, [onPhone, theme])

  useEffect(() => {
    if (!onPhone) return
    const image = new window.Image()
    image.onload = () => {
      const pen = photoRef.current?.getContext('2d')
      if (!pen) return
      const scale = image.naturalWidth / 1281 // the crop below is measured on the original
      pen.clearRect(0, 0, SIZE, SIZE)
      pen.drawImage(image, 230 * scale, 100 * scale, 940 * scale, 1000 * scale, 83, 70, 733, 780)

      // Fade the foot of the portrait into the halo; shorter on the pale theme, where a long fade looks washed out
      const fade = pen.createLinearGradient(0, theme === 'dark' ? 610 : 715, 0, theme === 'dark' ? 850 : 835)
      fade.addColorStop(0, '#000')
      fade.addColorStop(1, 'transparent')
      pen.globalCompositeOperation = 'destination-in'
      pen.fillStyle = fade
      pen.fillRect(0, 0, SIZE, SIZE)
      pen.globalCompositeOperation = 'source-over'
    }
    image.src = PHOTO
    return () => {
      image.onload = null
    }
  }, [onPhone, theme])

  return (
    <div className={`portrait ${theme === 'dark' ? 'is-dark' : 'is-light'}`}>
      <canvas ref={haloRef} className="halo" width={SIZE} height={SIZE} aria-hidden="true" />
      <canvas ref={photoRef} className="photo" width={SIZE} height={SIZE} role="img" aria-label="Mohammed Shaaz" />

      <style jsx>{`
        .portrait {
          position: relative;
          flex: 1;
          min-height: 150px;
        }

        canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .halo {
          animation: turn 70s linear infinite;
        }

        .photo {
          filter: grayscale(1) contrast(1.12) brightness(1.12);
        }

        .is-light .photo {
          filter: grayscale(1) contrast(1.08);
        }

        @keyframes turn {
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .halo {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}
