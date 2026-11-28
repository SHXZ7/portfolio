import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import Image from 'next/image'
import Aurora from './Aurora'
import HaloPortrait from './HaloPortrait'
import { ArrowDownRight, Download, Github, Linkedin } from 'lucide-react'

const ROLES = [
  'AI Engineer',
  'Data Engineer',
  'Full Stack Engineer',
]

export default function HeroSection({ theme = 'dark', onThemeChange }) {
  const canvasRef = useRef(null)
  const animRef   = useRef(null)

  // ── Canvas particle network ────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width  = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const small = window.innerWidth < 768
    const N = small ? 32 : 65
    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.4 + 0.4,
    }))
    const MAX = small ? 110 : 145

    const tick = () => {
      const w = canvas.width, h = canvas.height
      ctx.clearRect(0, 0, w, h)
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0
      }
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y
          const d  = Math.sqrt(dx * dx + dy * dy)
          if (d < MAX) {
            ctx.beginPath()
            ctx.strokeStyle = `rgba(200,255,92,${(1 - d / MAX) * 0.16})`
            ctx.lineWidth   = 0.7
            ctx.moveTo(pts[i].x, pts[i].y)
            ctx.lineTo(pts[j].x, pts[j].y)
            ctx.stroke()
          }
        }
      }
      for (const p of pts) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(200,255,92,0.32)'
        ctx.fill()
      }
      animRef.current = requestAnimationFrame(tick)
    }

    // Only draw while the hero is on screen
    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(animRef.current)
      if (entries[entries.length - 1].isIntersecting) {
        animRef.current = requestAnimationFrame(tick)
      }
    })
    observer.observe(canvas)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const isGreen = theme === 'dark'

  const textMain  = isGreen ? '#ffffff'            : '#0a0a0a'
  const textMuted = isGreen ? 'rgba(255,255,255,0.60)' : 'rgba(0,0,0,0.55)'
  const textLink  = isGreen ? 'rgba(255,255,255,0.78)' : 'rgba(0,0,0,0.68)'
  const accent    = '#C8FF5C'
  const fadeColor = isGreen ? '#060e06' : '#f2f7e8'

  // Parallax and fade-out follow the scroll position directly; Lenis already smooths it
  const { scrollY: pageScrollY } = useScroll()

  const photoOpacity   = useTransform(pageScrollY, [0, 700], [isGreen ? 0.55 : 0.45, 0])
  const photoScale     = useTransform(pageScrollY, [0, 1500], [1.02, 0.94])
  const photoX         = useTransform(pageScrollY, [0, 700], [0, 60])
  const auroraOpacity  = useTransform(pageScrollY, [0, 600], [isGreen ? 0.38 : 0.46, 0])

  const rolesOpacity   = useTransform(pageScrollY, [0, 240], [1, 0])
  const rolesX         = useTransform(pageScrollY, [0, 240], [0, 40])

  const contentOpacity = useTransform(pageScrollY, [0, 420], [1, 0])
  const contentY       = useTransform(pageScrollY, [0, 420], [0, 75])
  const contentScale   = useTransform(pageScrollY, [0, 420], [1, 0.96])

  const jumpTo = (id) => (event) => {
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    if (window.lenis) window.lenis.scrollTo(target, { immediate: true, force: true })
    else target.scrollIntoView()
  }

  // Same steps as the theme switch used on wider screens
  const chooseTheme = (next) => {
    localStorage.setItem('theme', next)
    window.dispatchEvent(new CustomEvent('theme-change', { detail: next }))
    onThemeChange?.(next)
  }

  // Custom staggered spring reveal animations for big screen entry
  const titleContainer = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.14, delayChildren: 0.25 }
    }
  }

  const wordVariant = {
    hidden: { y: "100%" },
    visible: {
      y: 0,
      transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } // Custom cubic easeOutExpo curve
    }
  }

  return (
    <section
      className="hero relative overflow-hidden flex flex-col"
      style={{
        // The top section keeps its original text style (see globals.css)
        fontFamily: 'var(--font-system)',
        background: isGreen
          ? 'linear-gradient(135deg,#040d00 0%,#091500 40%,#060e00 70%,#020800 100%)'
          : 'linear-gradient(135deg,#f2f7e8 0%,#e9f2d8 40%,#dcebc4 100%)',
      }}
    >
      {/* Particle canvas */}
      <canvas
        ref={canvasRef}
        className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: isGreen ? 1 : 0.35 }}
      />

      {/* Glow — bottom-left */}
      <div className="absolute pointer-events-none" style={{
        left:'-12%', bottom:'-8%', width:'60vw', height:'60vw',
        borderRadius:'50%',
        background: isGreen
          ? 'radial-gradient(circle,rgba(200,255,92,0.09) 0%,rgba(100,200,20,0.04) 50%,transparent 70%)'
          : 'radial-gradient(circle,rgba(142,196,56,0.10) 0%,transparent 70%)',
      }}/>

      {/* Glow — top-right */}
      <div className="absolute pointer-events-none" style={{
        right:'4%', top:'8%', width:'28vw', height:'28vw',
        borderRadius:'50%',
        background: isGreen
          ? 'radial-gradient(circle,rgba(200,255,92,0.05) 0%,transparent 70%)'
          : 'radial-gradient(circle,rgba(142,196,56,0.07) 0%,transparent 70%)',
      }}/>
      {/* Portrixe-style full-bleed background photo integration */}
      <motion.div 
        style={{ opacity: photoOpacity, scale: photoScale, x: photoX }}
        className="hidden md:block absolute top-0 right-0 w-[55%] h-full z-[1] select-none pointer-events-none overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, scale: 1.05, x: 20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full relative"
        >
          <Image 
            src="/IMG_2213.PNG" 
            alt="Mohammed Shaaz Background" 
            fill
            priority
            sizes="(min-width: 768px) 55vw, 1px"
            className="object-cover object-[60%_top]"
          />
        </motion.div>
      </motion.div>

      {/* Dynamic gradient overlays to blend the photo edge seamlessly */}
      <div className="hidden md:block absolute inset-0 z-[2] pointer-events-none select-none">
        {/* Left fade */}
        <div 
          className="absolute inset-0 transition-all duration-700"
          style={{
            background: `linear-gradient(to right, ${fadeColor} 40%, transparent 75%)`
          }}
        />
        {/* Right fade */}
        <div 
          className="absolute top-0 right-0 h-full w-[40%] transition-all duration-700"
          style={{
            background: `linear-gradient(to left, ${fadeColor} 5%, transparent 70%)`
          }}
        />
        {/* Bottom fade */}
        <div 
          className="absolute bottom-0 left-0 w-full h-[200px] transition-all duration-700"
          style={{
            background: `linear-gradient(to top, ${fadeColor} 30%, transparent)`
          }}
        />
      </div>

      {/* Dynamic WebGL Aurora Wave overlay (Dark Mode Only) */}
      {isGreen && (
        <motion.div 
          className="hidden md:block absolute inset-0 pointer-events-none select-none overflow-hidden"
          style={{ zIndex: 3, opacity: auroraOpacity }}
        >
          <Aurora 
            colorStops={['#040d00', '#C8FF5C', '#020800']}
            blend={0.5}
            amplitude={1.1}
            speed={0.5}
          />
        </motion.div>
      )}

      {/* ═══════════════════════ HERO BODY ════════════════════ */}
      <div className="relative z-10 flex-1 flex flex-col justify-between px-6 md:px-14 pt-[58px] md:pt-28 pb-4 md:pb-10">

        {/* Phones: name in the corner opposite the menu button */}
        <p className={`hero-brand md:hidden ${isGreen ? 'is-dark' : 'is-light'}`}>
          Mohammed Shaaz
          <i />
          <i />
        </p>

        {/* Roles — top right (Portrixe style) */}
        <motion.div style={{ opacity: rolesOpacity, x: rolesX }} className="hidden md:flex flex-col items-end gap-[10px] self-end">
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            className="flex flex-col items-end gap-[10px]"
          >
            {ROLES.map((role) => (
              <div
                key={role}
                className="flex items-center gap-3 group cursor-default"
              >
                <span
                  className="text-[15px] font-medium tracking-wide transition-all duration-300 group-hover:translate-x-[-4px]"
                  style={{ color: textLink }}
                >
                  {role}
                </span>
                <span
                  className="flex-shrink-0 transition-all duration-300 group-hover:scale-125"
                  style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: accent,
                    boxShadow: `0 0 8px ${accent}88`,
                  }}
                />
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Bottom block: tagline + BIG NAME + scroll */}
        <motion.div style={{ opacity: contentOpacity, y: contentY, scale: contentScale }} className="mt-auto z-10 relative flex-1 flex flex-col md:block md:flex-none">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
            className="w-full flex-1 flex flex-col md:block"
          >
            {/* Desktop block: tagline + BIG NAME */}
            <div className="hidden md:block w-full">
              {/* Tagline */}
              <p
                className="text-sm md:text-[15px] font-semibold mb-4 tracking-[0.18em] uppercase"
                style={{ color: textMuted }}
              >
                Engineering that drives impact.
              </p>

              {/* Giant name with Staggered Word Reveal */}
              <div className="relative">
                <motion.h1
                  variants={titleContainer}
                  initial="hidden"
                  animate="visible"
                  className="font-black leading-none select-none flex flex-wrap"
                  style={{
                    fontSize: 'clamp(56px, 12vw, 190px)',
                    color: textMain,
                    letterSpacing: '-0.03em',
                    lineHeight: 0.88,
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  <span className="inline-block overflow-hidden mr-[0.2em] py-1">
                    <motion.span variants={wordVariant} className="inline-block">
                      Mohammed
                    </motion.span>
                  </span>
                  <span className="inline-block overflow-hidden py-1 relative">
                    <motion.span variants={wordVariant} className="inline-block">
                      Shaaz
                    </motion.span>
                    <motion.sup
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.8, duration: 0.4 }}
                      style={{
                        color: accent,
                        fontSize: '0.28em',
                        fontWeight: 900,
                        verticalAlign: 'super',
                        letterSpacing: 0,
                        position: 'absolute',
                        top: '0.15em',
                      }}
                    >®</motion.sup>
                  </span>
                </motion.h1>

                {/* Green text-glow */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: isGreen
                      ? 'radial-gradient(ellipse 55% 35% at 25% 65%, rgba(200,255,92,0.06) 0%, transparent 70%)'
                      : 'none',
                  }}
                />
              </div>
            </div>

            {/* Mobile block: portrait, headline, actions and bottom bar */}
            <div className={`hero-mobile md:hidden ${isGreen ? 'is-dark' : 'is-light'}`}>
              <HaloPortrait theme={theme} />

              <h1 className="hero-headline">Engineering that drives impact.</h1>
              <p className="hero-sub">
                I build AI, data and full stack apps, from data pipelines and ML backends to the interfaces on top.
              </p>

              <div className="hero-actions">
                <a href="#contact" onClick={jumpTo('contact')}>Let&apos;s talk</a>
                <a href="#projects" onClick={jumpTo('projects')}>
                  See the work <ArrowDownRight size={18} aria-hidden="true" />
                </a>
              </div>

              <nav className="hero-dock" aria-label="Quick links">
                <a href="https://github.com/SHXZ7" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <Github size={18} />
                </a>
                <a
                  href="https://www.linkedin.com/in/mohammed-shaaz-098a1628b/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={18} />
                </a>
                <div className="hero-theme" role="group" aria-label="Colour theme">
                  {['dark', 'light'].map((option) => (
                    <button key={option} type="button" aria-pressed={theme === option} onClick={() => chooseTheme(option)}>
                      {option === 'dark' ? 'Dark' : 'Light'}
                    </button>
                  ))}
                </div>
                <a href="/cv/shaaz.pdf" download="Mohammed_Shaaz_CV.pdf" className="hero-cv" aria-label="Download CV">
                  CV <Download size={16} aria-hidden="true" />
                </a>
              </nav>
            </div>

            {/* Bottom row */}
            <div className="hidden md:flex items-center justify-between mt-8">
              {/* Scroll hint */}
              <div className="flex items-center gap-2.5">
                <div className="hidden md:block">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  </svg>
                </div>
                <span
                  className="text-[11px] font-semibold tracking-[0.2em] uppercase"
                  style={{ color: isGreen ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.38)' }}
                >
                  Scroll to explore
                </span>
              </div>

              {/* Decorative gradient line */}
              <div
                className="hidden md:block h-px flex-1 mx-10"
                style={{ background: 'linear-gradient(90deg,rgba(200,255,92,0.18),transparent)' }}
              />

              {/* Social labels */}
              <div className="hidden md:flex items-center gap-7">
                {[
                  { label: 'GitHub',   url: 'https://github.com/SHXZ7' },
                  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/mohammed-shaaz-098a1628b/' },
                ].map(({ label, url }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors duration-200 hover:text-[#C8FF5C]"
                    style={{ color: isGreen ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.38)', textDecoration: 'none' }}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none"
        style={{
          background: isGreen
            ? 'linear-gradient(to bottom,transparent,#040d00)'
            : 'linear-gradient(to bottom,transparent,#eff6e1)',
        }}
      />

      {/* Front page styles. Set as HTML so quotes are not escaped on the server, which breaks loading */}
      <style dangerouslySetInnerHTML={{ __html: `
        .hero {
          min-height: 100vh;
          min-height: 100svh;
        }

        .hero-mobile {
          display: flex;
          flex: 1;
          flex-direction: column;
          width: 100%;
          max-width: 460px;
          margin: 0 auto;
        }

        @media (min-width: 768px) {
          .hero-mobile,
          .hero-brand {
            display: none;
          }
        }

        .hero-mobile.is-dark,
        .hero-brand.is-dark {
          --name: #ffffff;
          --muted: rgba(255, 255, 255, 0.64);
          --edge: rgba(255, 255, 255, 0.16);
          --dock: rgba(255, 255, 255, 0.05);
          --accent: #c8ff5c;
          --pressed: #c8ff5c;
          --on-pressed: #0a1200;
        }

        .hero-mobile.is-light,
        .hero-brand.is-light {
          --name: #14260a;
          --muted: #4a5d3a;
          --edge: rgba(30, 62, 8, 0.2);
          --dock: rgba(255, 255, 255, 0.6);
          --accent: #4a7511;
          --pressed: #14260a;
          --on-pressed: #eff6e1;
        }

        /* Lines up with the menu button */
        .hero-brand {
          position: absolute;
          top: 16px;
          left: 24px;
          display: flex;
          align-items: center;
          gap: 4px;
          height: 32px;
          margin: 0;
          color: var(--name);
          font-family: var(--font-body);
          font-size: 15px;
          font-weight: 600;
        }

        @media (min-width: 768px) {
          .hero-brand {
            display: none;
          }
        }

        .hero-brand i {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent);
        }

        .hero-brand i:first-of-type {
          margin-left: 6px;
        }

        .hero-headline {
          max-width: 11em;
          margin: 10px 0 0;
          color: var(--name);
          font-family: var(--font-body);
          font-size: clamp(31px, min(10.2vw, 6.4vh), 46px);
          font-weight: 400;
          line-height: 1.08;
          letter-spacing: -0.03em;
        }

        .hero-sub {
          margin: 12px 0 0;
          color: var(--muted);
          font-family: var(--font-body);
          font-size: 14px;
          line-height: 1.55;
        }

        .hero-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 16px;
          font-family: var(--font-body);
        }

        /* Comfortable thumb targets */
        .hero-actions a {
          display: flex;
          align-items: center;
          gap: 6px;
          min-height: 46px;
          padding: 0 16px;
          color: var(--name);
          font-size: 15px;
          font-weight: 500;
          -webkit-tap-highlight-color: transparent;
        }

        .hero-actions a:first-child {
          padding: 0 24px;
          border-radius: 999px;
          background: #c8ff5c;
          color: #0a1200;
          font-weight: 600;
        }

        .hero-actions a:active,
        .hero-dock a:active {
          transform: scale(0.96);
        }

        /* Floating bar: profiles, theme and CV */
        .hero-dock {
          display: flex;
          align-items: center;
          align-self: center;
          justify-content: space-between;
          gap: 2px;
          width: 100%;
          max-width: 340px;
          margin-top: 16px;
          padding: 5px;
          border: 1px solid var(--edge);
          border-radius: 999px;
          background: var(--dock);
          font-family: var(--font-body);
        }

        .hero-dock > a {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          min-width: 42px;
          height: 42px;
          color: var(--name);
          font-size: 14px;
          font-weight: 600;
          -webkit-tap-highlight-color: transparent;
        }

        .hero-dock > .hero-cv {
          padding: 0 12px;
        }

        .hero-theme {
          display: flex;
        }

        .hero-theme button {
          height: 42px;
          padding: 0 14px;
          border: 0;
          border-radius: 999px;
          background: none;
          color: var(--muted);
          font-size: 14px;
          font-weight: 600;
          -webkit-tap-highlight-color: transparent;
        }

        .hero-theme button[aria-pressed='true'] {
          background: var(--pressed);
          color: var(--on-pressed);
        }

        @keyframes heroBounce {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(4px); }
        }
      ` }} />
    </section>
  )
}
