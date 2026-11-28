import {
  BrainCircuit,
  ChartColumn,
  Database,
  Filter,
  Gauge,
  Sigma,
  Table,
  Zap,
} from 'lucide-react'
import ScrollIn from './ScrollIn'

// Logo files live in public/icons/tech (from Devicon, MIT licence)
const logo = (name, file) => ({ name, logo: `/icons/tech/${file}.svg` })
const icon = (name, Icon) => ({ name, Icon })

const TOOL_GROUPS = [
  {
    title: 'Languages',
    tools: [
      logo('Python', 'python'),
      logo('JavaScript', 'javascript'),
      icon('SQL', Database),
      logo('C', 'c'),
      logo('HTML', 'html5'),
      logo('CSS', 'css3'),
    ],
  },
  {
    title: 'Frameworks & Libraries',
    tools: [
      logo('React', 'react'),
      logo('Next.js', 'nextjs'),
      logo('FastAPI', 'fastapi'),
      logo('Pandas', 'pandas'),
      logo('NumPy', 'numpy'),
      logo('Matplotlib', 'matplotlib'),
    ],
  },
  {
    title: 'Data & Analytics',
    tools: [
      logo('Apache Airflow', 'apacheairflow'),
      icon('Power BI', ChartColumn),
      icon('Excel', Table),
      icon('DAX', Sigma),
      icon('Power Query', Filter),
    ],
  },
  {
    title: 'Machine Learning',
    tools: [
      icon('XGBoost', Zap),
      icon('Supervised Learning', BrainCircuit),
      icon('Model Evaluation', Gauge),
    ],
  },
  {
    title: 'Databases & Tools',
    tools: [
      logo('MongoDB', 'mongodb'),
      logo('PostgreSQL', 'postgresql'),
      logo('GitHub', 'github'),
      logo('VS Code', 'vscode'),
    ],
  },
]

// Shown as text-only tiles and left out of the tool count
const SPOKEN = ['English', 'Malayalam', 'Hindi']

const TOOL_COUNT = TOOL_GROUPS.reduce((total, group) => total + group.tools.length, 0)

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

function Tint({ id, from, to }) {
  const [low, high] = [channels(from), channels(to)]
  return (
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues={`${low[0]} ${high[0]}`} />
        <feFuncG type="table" tableValues={`${low[1]} ${high[1]}`} />
        <feFuncB type="table" tableValues={`${low[2]} ${high[2]}`} />
      </feComponentTransfer>
    </filter>
  )
}

export default function SkillsSection({ theme = 'dark' }) {
  const isDark = theme === 'dark'

  return (
    <div className={`toolkit ${isDark ? 'is-dark' : 'is-light'}`}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <Tint id="toolkit-tint-dark" from="#7da832" to="#f1ffd0" />
        <Tint id="toolkit-tint-light" from="#243a0a" to="#a6d455" />
      </svg>

      <ScrollIn>
        <div className="type-header">
          <h2 className={`type-title ${
            isDark ? 'text-white' : 'text-[#14260a]'
          }`}>
            Technical Skills
          </h2>
          <p className={`type-lead ${
            isDark ? 'text-white/70' : 'text-[#37492b]'
          }`}>
            A practical toolkit I use to build data products, machine learning systems, and production-grade web applications.
          </p>
          <p className={`type-label mt-4 ${isDark ? 'text-white/45' : 'text-[#55664a]'}`}>
            {TOOL_COUNT} tools · {TOOL_GROUPS.length} categories
          </p>
        </div>
      </ScrollIn>

      {TOOL_GROUPS.map((group) => (
        <ScrollIn key={group.title}>
          <div className="toolkit-row">
            <h4>{group.title}</h4>
            <ul>
              {group.tools.map(({ name, logo: src, Icon }) => (
                <li className="tool" key={name}>
                  <span className="tool-mark" aria-hidden="true">
                    {src ? (
                      <img src={src} alt="" loading="lazy" />
                    ) : (
                      <Icon strokeWidth={1.8} />
                    )}
                  </span>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollIn>
      ))}

      <ScrollIn>
        <div className="toolkit-row">
          <h4>Spoken Languages</h4>
          <ul>
            {SPOKEN.map((name) => (
              <li className="tool is-text" key={name}>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </ScrollIn>

      <style jsx>{`
        .toolkit {
          --line: rgba(255, 255, 255, 0.18);
          --text: #ffffff;
          --accent: #c8ff5c;
          --tile: rgba(200, 255, 92, 0.1);
          --icon: #c8ff5c;
          --tint: url(#toolkit-tint-dark);
        }

        .toolkit.is-light {
          --line: rgba(30, 62, 8, 0.2);
          --text: #14260a;
          --accent: #4a7511;
          --tile: #dcf3a8;
          --icon: #3f660c;
          --tint: url(#toolkit-tint-light);
        }

        .toolkit-row {
          display: grid;
          grid-template-columns: 200px minmax(0, 1fr);
          align-items: start;
          margin-top: clamp(32px, 4.5vw, 52px);
        }

        h4 {
          margin: 0;
          padding: 23px 16px 0 0;
          color: var(--accent);
          font-family: var(--font-body);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.2em;
          line-height: 1.5;
          text-transform: uppercase;
        }

        ul {
          display: flex;
          flex-wrap: wrap;
          gap: 14px 12px;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .tool {
          position: relative;
          display: flex;
          align-items: center;
          gap: 14px;
          min-height: 64px;
          padding: 12px 22px 12px 18px;
          color: var(--text);
          font-size: 15px;
          font-weight: 600;
          line-height: 1.25;
        }

        /* Two offset corner lines make the open-cornered outline */
        .tool::before,
        .tool::after {
          content: '';
          position: absolute;
          pointer-events: none;
          border: 0 solid var(--line);
          transition: border-color 200ms ease;
        }

        .tool::before {
          inset: 0 9px 9px 0;
          border-top-width: 1px;
          border-left-width: 1px;
        }

        .tool::after {
          inset: 9px 0 0 9px;
          border-right-width: 1px;
          border-bottom-width: 1px;
        }

        .tool:hover::before,
        .tool:hover::after {
          border-color: var(--accent);
        }

        .tool.is-text {
          padding-left: 22px;
        }

        .tool-mark {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          background: var(--tile);
          color: var(--icon);
          /* Notched top-right corner */
          clip-path: polygon(0 0, calc(100% - 9px) 0, 100% 9px, 100% 100%, 0 100%);
        }

        .tool-mark img,
        .tool-mark :global(svg) {
          width: 22px;
          height: 22px;
          object-fit: contain;
        }

        .tool-mark img {
          filter: var(--tint);
        }

        @media (max-width: 767px) {
          .toolkit-row {
            grid-template-columns: 1fr;
            gap: 10px;
            margin-top: 22px;
          }

          h4 {
            padding: 0;
            font-size: 11px;
          }

          ul {
            gap: 6px;
          }

          .tool {
            gap: 8px;
            min-height: 42px;
            padding: 7px 13px 7px 9px;
            font-size: 13px;
          }

          .tool::before {
            inset: 0 6px 6px 0;
          }

          .tool::after {
            inset: 6px 0 0 6px;
          }

          .tool.is-text {
            padding-left: 14px;
          }

          .tool-mark {
            width: 26px;
            height: 26px;
            clip-path: polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 0 100%);
          }

          .tool-mark img,
          .tool-mark :global(svg) {
            width: 16px;
            height: 16px;
          }
        }
      `}</style>
    </div>
  )
}
