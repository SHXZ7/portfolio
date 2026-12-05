'use client'

import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { PROJECTS } from '@/lib/projectsData'
import ScrollIn from '@/components/ScrollIn'
import ProjectModal from '@/components/ProjectModal'
import ProjectShowcase from '@/components/ProjectShowcase'
import { track } from '@/lib/track'

// Creative Lens ('03') is not featured on the front page
const FEATURED = PROJECTS.filter(p => p.id !== '03')

export default function ProjectsSection({ theme = 'dark' }) {
  const isDark = theme === 'dark'
  const [openProject, setOpenProject] = useState(null)
  const closeProject = useCallback(() => setOpenProject(null), [])
  const openDetails = useCallback((project) => {
    setOpenProject(project)
    track('open', project.slug)
  }, [])

  const [onPhone, setOnPhone] = useState(false)
  const [unsupported, setUnsupported] = useState(false)
  const showCards = useCallback(() => setUnsupported(true), [])
  useEffect(() => {
    // Visitors who prefer less motion keep the swipeable cards
    const query = window.matchMedia('(max-width: 767px) and (prefers-reduced-motion: no-preference)')
    const update = () => setOnPhone(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return (
    <section
      id="projects"
      className={`projects-stack-section scroll-mt-20 ${isDark ? 'is-dark' : 'is-light'}`}
    >
      <ScrollIn>
        <div className="projects-stack-header">
          <h2 className="type-title">Selected Projects</h2>
          <p className="type-lead projects-stack-subtitle">
            Explore my portfolio of data science, machine learning, and full-stack development projects. Click a project to view details.
          </p>
        </div>
      </ScrollIn>

      {onPhone && !unsupported ? (
        <ProjectShowcase projects={FEATURED} onOpen={openDetails} onUnsupported={showCards} />
      ) : (
        <div className="projects-stack-list">
          {FEATURED.map((project, index) => (
            <StickyProject
              key={project.id}
              project={project}
              index={index}
              total={FEATURED.length}
              isReversed={index % 2 === 1}
              onOpen={openDetails}
            />
          ))}
        </div>
      )}

      {openProject && <ProjectModal project={openProject} theme={theme} onClose={closeProject} />}

      <style jsx>{`
        .projects-stack-section {
          --page-bg: #030800;
          --surface-bg: #030800;
          --brand: #C8FF5C;
          --brand-strong: #C8FF5C;
          --text-main: #f8f8f6;
          --text-muted: rgba(248, 248, 246, 0.62);
          --text-soft: rgba(248, 248, 246, 0.42);
          background: var(--page-bg);
          color: var(--text-main);
          font-family: inherit;
          position: relative;
          overflow: visible;
          transition: background-color 700ms ease, color 700ms ease;
        }

        .projects-stack-section.is-light {
          --page-bg: #eff6e1;
          --surface-bg: #eff6e1;
          --brand: #86c12c;
          --brand-strong: #213d0a;
          --text-main: #14260a;
          --text-muted: rgba(20, 38, 10, 0.7);
          --text-soft: rgba(20, 38, 10, 0.5);
        }

        .projects-stack-header {
          position: relative;
          z-index: 1;
          max-width: 1480px;
          margin: 0 auto;
          padding: clamp(48px, 6vw, 80px) clamp(24px, 6vw, 72px) clamp(24px, 3vw, 40px);
        }

        /* Trailing space lets the last card hold before the whole stack scrolls away */
        .projects-stack-list::after {
          content: '';
          display: block;
          height: 4vh;
        }

        .projects-stack-header h2 {
          color: #ffffff;
        }

        /* Same title and description colours as the other sections */
        .projects-stack-subtitle {
          color: rgba(255, 255, 255, 0.7);
        }

        .projects-stack-section.is-light .projects-stack-header h2 {
          color: #14260a;
        }

        .projects-stack-section.is-light .projects-stack-subtitle {
          color: #37492b;
        }

        @media (max-width: 900px) {
          .projects-stack-header {
            padding: 40px 20px 20px;
          }
          .projects-stack-list {
            display: flex;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            gap: 18px;
            padding: 6px 20px 24px;
          }
          .projects-stack-list::-webkit-scrollbar,
          .projects-stack-list::after {
            display: none;
          }
        }
      `}</style>
    </section>
  )
}

function StickyProject({ project, index, total, isReversed, onOpen }) {
  return (
    <article
      className="project-sticky-card"
      style={{
        zIndex: 20 + index
      }}
    >
      <div className={`project-layout ${isReversed ? 'is-reversed' : ''}`}>
        <div className="project-media">
          <ProjectImage project={project} priority={index < 2} onOpen={onOpen} />
        </div>
        <ProjectInfo project={project} index={index} total={total} onOpen={onOpen} />
      </div>

      <style jsx>{`
        /*
          Every card has the same height, sticky offset and margin, so each one
          fully covers the previous card and the stack releases together.
        */
        .project-sticky-card {
          --card-height: clamp(560px, 76vh, 680px);
          position: sticky;
          top: max(0px, calc((100vh - var(--card-height)) / 2));
          height: var(--card-height);
          margin-bottom: 16vh;
          background: var(--surface-bg);
          display: flex;
          align-items: center;
          overflow: hidden;
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          will-change: transform;
          contain: paint;
        }

        .project-media {
          min-width: 0;
        }

        .project-layout {
          width: min(1480px, 100%);
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, 1.18fr) minmax(360px, 0.82fr);
          align-items: center;
          gap: clamp(48px, 6vw, 96px);
          padding: 24px clamp(24px, 6vw, 72px);
          transform: translate3d(0, 0, 0);
        }

        .project-layout.is-reversed {
          grid-template-columns: minmax(360px, 0.82fr) minmax(0, 1.18fr);
        }

        .project-layout.is-reversed .project-media {
          order: 2;
        }

        .project-layout.is-reversed :global(.project-info) {
          order: 1;
        }

        /* Too short to fit a whole card: scroll normally instead of clipping */
        @media (min-width: 901px) and (max-height: 579px) {
          .project-sticky-card {
            position: relative;
            top: auto;
            height: auto;
            margin-bottom: 48px;
          }
        }

        @media (max-width: 900px) {
          .project-sticky-card {
            position: relative;
            top: auto;
            height: auto;
            margin-bottom: 0;
            align-items: flex-start;
            min-height: auto;
            flex: 0 0 88vw;
            max-width: 400px;
            scroll-snap-align: center;
            scroll-snap-stop: always;
            border-radius: 24px;
            border: 1px solid rgba(200, 255, 92, 0.2);
            background: color-mix(in srgb, var(--surface-bg) 95%, #000);
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
          }

          :global(.projects-stack-section.is-dark) .project-sticky-card {
            background: var(--surface-bg);
            box-shadow: none;
          }

          :global(.projects-stack-section.is-light) .project-sticky-card {
            background: #ffffff;
            border-color: rgba(30, 62, 8, 0.14);
            box-shadow: 0 8px 24px rgba(30, 62, 8, 0.1);
          }

          .project-layout,
          .project-layout.is-reversed {
            grid-template-columns: 1fr;
            gap: 14px;
            padding: 14px 14px 18px;
          }

          .project-layout.is-reversed .project-media,
          .project-layout.is-reversed :global(.project-info) {
            order: initial;
          }
        }
      `}</style>
    </article>
  )
}

function ProjectImage({ project, priority, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      aria-label={`View ${project.title} details`}
      aria-haspopup="dialog"
      style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none', cursor: 'pointer' }}
    >
      <div className="project-image-shell">
        <Image
          src={project.previewImage || project.image}
          alt={`${project.title} project preview`}
          fill
          priority={priority}
          sizes="(max-width: 900px) 100vw, 58vw"
          className="project-image"
        />

      <style jsx>{`
        .project-image-shell {
          position: relative;
          width: 100%;
          aspect-ratio: 1.555 / 1;
          overflow: hidden;
          background: var(--page-bg);
        }

        .project-image-shell :global(.project-image) {
          object-fit: cover;
          object-position: center top;
          transform-origin: center top;
          transform: scale(1.01);
          transition: transform 700ms ease;
        }

        .project-image-shell:hover :global(.project-image) {
          transform: scale(1.045);
        }

        @media (max-width: 900px) {
          .project-image-shell {
            aspect-ratio: 1.555 / 1;
            border-radius: 16px;
            overflow: hidden;
          }
        }
      `}</style>
    </div>
  </button>
  )
}

function ProjectInfo({ project, index, total, onOpen }) {
  const hasGitHub = project.github && project.github !== '#'

  return (
    <div className="project-info">
      <div className="project-rule" />

      <div className="project-tags">
        {project.tags.map((tag) => (
          <span key={tag}>
            {tag}
          </span>
        ))}
      </div>

      <h3>
        <button type="button" className="project-title-link" onClick={() => onOpen(project)} aria-haspopup="dialog">
          {project.title}
        </button>
      </h3>
      <p className="project-subtitle">{project.subtitle}</p>
      <p className="project-description">{project.description}</p>

      <div className="project-stack">
        {project.stack.map((tech) => (
          <span key={tech}>{tech}</span>
        ))}
      </div>

      <div className="project-actions">
        <button type="button" className="project-btn-details" onClick={() => onOpen(project)} aria-haspopup="dialog">
          View details
        </button>
        {project.live && (
          <a href={project.live} target="_blank" rel="noopener noreferrer">
            Demo
          </a>
        )}
        {hasGitHub && (
          <a href={project.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        )}
      </div>

      <div className="project-progress" aria-hidden="true">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            style={{
              width: i === index ? 22 : 6,
              background: i === index ? 'var(--brand)' : 'var(--text-soft)'
            }}
          />
        ))}
        <small>
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </small>
      </div>

      <style jsx>{`
        .project-info {
          position: relative;
          color: var(--text-main);
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .project-rule {
          width: min(100%, 520px);
          height: 1.5px;
          margin-bottom: clamp(20px, 3.5vh, 36px);
          background: var(--brand);
          box-shadow: 0 0 18px color-mix(in srgb, var(--brand) 24%, transparent);
        }

        .project-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 20px;
        }

        :global(.projects-stack-section.is-light) .project-tags span {
          border-color: transparent;
          background: #d6f591;
        }

        .project-tags span {
          border: 1px solid color-mix(in srgb, var(--brand) 38%, transparent);
          border-radius: 999px;
          padding: 5px 12px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--brand-strong);
          background: color-mix(in srgb, var(--brand) 7%, transparent);
        }

        h3 {
          margin: 0 0 14px;
          color: var(--text-main);
          font-size: clamp(36px, 4.2vw, 62px);
          font-weight: 600;
          line-height: 1;
          letter-spacing: 0;
        }

        .project-title-link {
          padding: 0;
          border: 0;
          background: none;
          color: inherit;
          font: inherit;
          letter-spacing: inherit;
          text-align: left;
          cursor: pointer;
          transition: color 200ms ease;
        }

        .project-title-link:hover {
          color: var(--brand);
        }

        .project-subtitle {
          margin: 0 0 16px;
          color: var(--text-muted);
          font-size: clamp(15px, 1.3vw, 19px);
          font-weight: 600;
          line-height: 1.35;
        }

        .project-description {
          margin: 0 0 22px;
          max-width: 560px;
          color: var(--text-muted);
          font-size: 15px;
          line-height: 1.7;
          font-weight: 400;
        }

        .project-stack {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          max-width: 580px;
          margin-bottom: 26px;
        }

        .project-stack span {
          border: 1px solid color-mix(in srgb, var(--text-main) 10%, transparent);
          border-radius: 4px;
          color: var(--text-soft);
          padding: 6px 10px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .project-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: center;
        }

        .project-actions a,
        .project-actions button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 92px;
          height: 44px;
          padding: 0 18px;
          border: 1px solid var(--brand);
          color: var(--brand-strong);
          text-decoration: none;
          text-transform: uppercase;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          transition: background 220ms ease, color 220ms ease, transform 220ms ease;
        }

        .project-actions .project-btn-details {
          background: var(--brand);
          color: #000;
        }

        .project-actions a:hover,
        .project-actions button:hover {
          background: var(--brand);
          color: #000;
          transform: translateY(-2px);
        }

        .project-progress {
          display: flex;
          gap: 7px;
          align-items: center;
          margin-top: 28px;
        }

        .project-progress small {
          margin-left: 8px;
          color: var(--text-muted);
          font-size: 11px;
          font-weight: 400;
          letter-spacing: 0.16em;
        }

        .project-progress span {
          height: 2px;
          border-radius: 999px;
          transition: width 260ms ease, background 260ms ease;
        }

        @media (max-width: 900px) {
          .project-rule {
            display: none;
          }

          .project-tags {
            gap: 6px;
            margin-bottom: 8px;
          }

          h3 {
            font-size: 25px;
            margin-bottom: 4px;
          }

          .project-subtitle {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 1;
            overflow: hidden;
            font-size: 14px;
            margin-bottom: 8px;
          }

          .project-description {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 3;
            overflow: hidden;
            font-size: 13.5px;
            margin-bottom: 12px;
            line-height: 1.55;
          }

          .project-stack {
            margin-bottom: 14px;
            gap: 6px;
          }

          .project-stack span {
            padding: 3px 8px;
            font-size: 11px;
            letter-spacing: 0.04em;
          }

          .project-stack span:nth-child(n + 5) {
            display: none;
          }

          .project-actions {
            gap: 8px;
          }

          .project-actions a,
          .project-actions button {
            flex: 1;
            height: 44px;
            min-width: 0;
            padding: 0 10px;
            font-size: 11px;
          }

          .project-actions .project-btn-details {
            flex: 1.5;
          }

          .project-progress {
            margin-top: 14px;
          }
        }

        @media (max-width: 360px) {
          .project-actions a,
          .project-actions button {
            padding: 0 6px;
            font-size: 10.5px;
            letter-spacing: 0.03em;
            white-space: nowrap;
          }
        }
      `}</style>
    </div>
  )
}
