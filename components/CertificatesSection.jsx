import { ArrowUpRight } from 'lucide-react'
import ScrollIn from './ScrollIn'

// The IBM specialisation as a spotlight panel, beside a compact list of the other certificates
export default function CertificatesSection({ certifications, courseCount, phases, theme = 'dark', onSyllabus }) {
  // Newest first; certificates from the same year keep their order
  const list = [...certifications].sort((a, b) => Number(b.date) - Number(a.date))

  return (
    <div className={`certs ${theme === 'dark' ? 'is-dark' : 'is-light'}`}>
      <ScrollIn>
        <article className="spotlight">
          <p className="spotlight-kicker">
            <img src="/ibm/ibm.png" alt="" />
            IBM professional certificate
          </p>

          <h3>
            <span className="spotlight-count">{courseCount}</span>
            <span className="spotlight-title">courses in Generative AI Engineering</span>
          </h3>

          <ol>
            {phases.map((phase, index) => (
              <li key={phase}>
                <small>{String(index + 1).padStart(2, '0')}</small>
                {phase}
              </li>
            ))}
          </ol>

          <div className="spotlight-actions">
            <a href="/ibm/main cert.pdf" target="_blank" rel="noopener noreferrer">
              View certificate <ArrowUpRight size={16} />
            </a>
            <button type="button" onClick={onSyllabus} aria-haspopup="dialog">
              Explore syllabus
            </button>
          </div>
        </article>
      </ScrollIn>

      <ScrollIn>
        <ul className="cert-list">
          {list.map((certificate) => (
            <li key={certificate.id}>
              <a href={certificate.certificateUrl} target="_blank" rel="noopener noreferrer">
                <span>
                  <span className="cert-title">{certificate.title}</span>
                  <span className="cert-meta">
                    {certificate.issuer}, {certificate.date}
                  </span>
                </span>
                <ArrowUpRight className="cert-arrow" size={20} strokeWidth={1.8} />
              </a>
            </li>
          ))}
        </ul>
      </ScrollIn>

      <style jsx>{`
        .certs {
          --line: rgba(255, 255, 255, 0.13);
          --title: #ffffff;
          --muted: rgba(255, 255, 255, 0.55);
          --hover: #c8ff5c;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
          gap: clamp(24px, 4vw, 48px);
        }

        .certs.is-light {
          --line: rgba(30, 62, 8, 0.18);
          --title: #14260a;
          --muted: #55664a;
          --hover: #4a7511;
        }

        /* Let the panel match the height of the list */
        .certs :global(.scroll-in),
        .certs :global(.scroll-in > div) {
          height: 100%;
        }

        .spotlight {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 24px;
          height: 100%;
          padding: clamp(24px, 3vw, 40px);
          border-radius: 24px;
          background: #c8ff5c;
          color: #0a1200;
        }

        .spotlight-kicker {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0;
          font-size: 14px;
          font-weight: 600;
        }

        .spotlight-kicker img {
          width: 38px;
          height: 38px;
          padding: 6px;
          border-radius: 10px;
          background: #ffffff;
          object-fit: contain;
        }

        h3 {
          margin: 0;
        }

        .spotlight-count {
          display: block;
          font-size: clamp(112px, 15vw, 190px);
          font-weight: 700;
          line-height: 0.9;
          letter-spacing: -0.05em;
        }

        .spotlight-title {
          display: block;
          max-width: 15em;
          margin-top: 10px;
          font-size: clamp(22px, 2.4vw, 31px);
          font-weight: 700;
          line-height: 1.18;
          letter-spacing: -0.02em;
        }

        ol {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        ol li {
          display: flex;
          gap: 16px;
          padding: 11px 0;
          border-top: 1px solid rgba(10, 18, 0, 0.22);
          font-size: 15px;
          font-weight: 600;
        }

        ol small {
          width: 22px;
          font-size: 13px;
          opacity: 0.6;
        }

        .spotlight-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .spotlight-actions a,
        .spotlight-actions button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 44px;
          padding: 0 20px;
          border: 1px solid #0a1200;
          border-radius: 999px;
          background: none;
          color: #0a1200;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 200ms ease, color 200ms ease;
        }

        .spotlight-actions a,
        .spotlight-actions button:hover {
          background: #0a1200;
          color: #c8ff5c;
        }

        .spotlight-actions a:hover {
          background: transparent;
          color: #0a1200;
        }

        .cert-list {
          display: flex;
          flex-direction: column;
          height: 100%;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .cert-list li {
          display: flex;
          flex: 1;
          border-bottom: 1px solid var(--line);
        }

        .cert-list li:first-child {
          border-top: 1px solid var(--line);
        }

        .cert-list a {
          display: flex;
          flex: 1;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 16px 4px;
          color: var(--muted);
          transition: padding 300ms ease, color 200ms ease;
        }

        .cert-title {
          display: block;
          color: var(--title);
          font-size: clamp(17px, 1.6vw, 21px);
          font-weight: 600;
          line-height: 1.3;
          transition: color 200ms ease;
        }

        .cert-meta {
          display: block;
          margin-top: 4px;
          font-size: 14px;
        }

        .cert-list :global(.cert-arrow) {
          flex-shrink: 0;
          transition: transform 300ms ease, color 200ms ease;
        }

        .cert-list a:hover,
        .cert-list a:focus-visible {
          padding-left: 16px;
          color: var(--hover);
        }

        .cert-list a:hover .cert-title,
        .cert-list a:focus-visible .cert-title {
          color: var(--hover);
        }

        .cert-list a:hover :global(.cert-arrow),
        .cert-list a:focus-visible :global(.cert-arrow) {
          transform: translate(3px, -3px);
        }

        @media (max-width: 900px) {
          .certs {
            grid-template-columns: minmax(0, 1fr);
          }

          .certs :global(.scroll-in),
          .certs :global(.scroll-in > div) {
            height: auto;
          }
        }

        @media (max-width: 767px) {
          .spotlight {
            gap: 16px;
            padding: 20px;
          }

          .spotlight-count {
            font-size: 84px;
          }

          .spotlight-title {
            margin-top: 4px;
            font-size: 20px;
          }

          ol {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            column-gap: 14px;
          }

          ol li {
            gap: 8px;
            padding: 9px 0;
            font-size: 13.5px;
          }

          ol small {
            width: auto;
          }

          .spotlight-actions a,
          .spotlight-actions button {
            flex: 1;
            justify-content: center;
            padding: 0 12px;
            font-size: 13.5px;
            white-space: nowrap;
          }

          .cert-list a {
            gap: 14px;
            padding: 12px 2px;
          }

          .cert-title {
            font-size: 15.5px;
          }

          .cert-meta {
            margin-top: 2px;
            font-size: 12.5px;
          }
        }
      `}</style>
    </div>
  )
}
