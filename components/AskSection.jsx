import { useEffect, useRef, useState } from 'react'
import { track } from '@/lib/track'
import { Github, Linkedin, Mail, ArrowUp } from 'lucide-react'
import KnotGraphic from './KnotGraphic'
import ScrollIn from './ScrollIn'

const EMAIL = 'shaazney123@gmail.com'

const LINKS = [
  { label: 'Email', href: `mailto:${EMAIL}`, Icon: Mail },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mohammed-shaaz-098a1628b/', Icon: Linkedin },
  { label: 'GitHub', href: 'https://github.com/SHXZ7', Icon: Github },
]

const SUGGESTIONS = [
  'What does Shaaz do at Caudal AI?',
  'Which AI projects has he built?',
  'What are his core skills?',
  'How can I work with him?',
]

const GREETING = {
  role: 'assistant',
  content: "Hi! Ask me about Shaaz's work, projects or experience.",
}

const FAILED = `Sorry, I couldn't answer just now. Please try again, or email Shaaz at ${EMAIL}`

// Turns web and email addresses in a reply into links
function withLinks(text) {
  return text.split(/(https?:\/\/[^\s)]+[^\s).,]|[\w.+-]+@[\w-]+\.\w+(?:\.\w+)*)/g).map((part, i) => {
    if (i % 2 === 0) return part
    const isWeb = part.startsWith('http')
    return (
      <a
        key={i}
        href={isWeb ? part : `mailto:${part}`}
        target={isWeb ? '_blank' : undefined}
        rel="noopener noreferrer"
        style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}
      >
        {part}
      </a>
    )
  })
}

// Contact section: an introduction beside a live chat with the AI assistant
export default function AskSection({ theme = 'dark' }) {
  const [messages, setMessages] = useState([GREETING])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [overflowing, setOverflowing] = useState(false)
  const threadRef = useRef(null)
  const isDark = theme === 'dark'
  const asked = messages.some((m) => m.role === 'user')

  // Keep the newest message in view without moving the page itself
  useEffect(() => {
    const thread = threadRef.current
    if (!thread) return
    setOverflowing(thread.scrollHeight > thread.clientHeight + 1)
    if (!asked) return
    const bubbles = thread.querySelectorAll('.ask-message')
    const newest = bubbles[bubbles.length - 1]
    // A long reply stops at its first line rather than jumping to its end
    thread.scrollTo({
      top: Math.min(newest.offsetTop - 16, thread.scrollHeight - thread.clientHeight),
      behavior: 'smooth',
    })
  }, [messages, loading, asked])

  const send = async (text) => {
    const question = text.trim()
    if (!question || loading) return

    const history = [...messages, { role: 'user', content: question }]
    setMessages(history)
    setInput('')
    setLoading(true)
    track('chat')

    let answer
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.filter((m) => !m.failed).map(({ role, content }) => ({ role, content })),
        }),
      })
      const data = await response.json()
      answer = data.reply
        ? { role: 'assistant', content: data.reply }
        : { role: 'assistant', content: FAILED, failed: true }
    } catch {
      answer = { role: 'assistant', content: FAILED, failed: true }
    }
    setMessages((previous) => [...previous, answer])
    setLoading(false)
  }

  const submit = (event) => {
    event.preventDefault()
    send(input)
  }

  return (
    <div className={`ask ${isDark ? 'is-dark' : 'is-light'}`}>
      <div className="ask-intro">
        <ScrollIn>
          <h2 className="type-title ask-title">Let's Work Together</h2>
          <p className="type-lead ask-lead">
            Ask my AI assistant about my experience, projects and skills, and get an answer straight
            away. Prefer a person? <a href={`mailto:${EMAIL}`}>Email me</a>.
          </p>
          <p className="ask-badge">
            <span />
            Built with Next.js and Groq
          </p>
          <div className="ask-knot">
            <KnotGraphic colour={isDark ? '#c8ff5c' : '#4d6d19'} />
          </div>
        </ScrollIn>
      </div>

      <ScrollIn>
        <div className="ask-panel">
          <div
            className="ask-thread"
            ref={threadRef}
            aria-live="polite"
            // Lets the wheel scroll the chat, but only once there is something to scroll
            {...(overflowing && { 'data-lenis-prevent': true })}
          >
            {messages.map((message, index) => (
              <div key={index} className={`ask-message is-${message.role}`}>
                {message.role === 'assistant' && <img src="/photo.jpg" alt="" />}
                <p>{withLinks(message.content)}</p>
              </div>
            ))}

            {loading && (
              <div className="ask-message is-assistant">
                <img src="/photo.jpg" alt="" />
                <p className="ask-typing" aria-label="The assistant is typing">
                  <span />
                  <span />
                  <span />
                </p>
              </div>
            )}

            {!asked && (
              <ul className="ask-suggestions">
                {SUGGESTIONS.map((suggestion) => (
                  <li key={suggestion}>
                    <button type="button" onClick={() => send(suggestion)}>
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="ask-bar">
            <div className="ask-links">
              {LINKS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  title={label}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                >
                  <Icon size={19} strokeWidth={1.8} />
                </a>
              ))}
            </div>

            <form onSubmit={submit}>
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Message..."
                aria-label="Message the AI assistant"
                maxLength={1500}
                autoComplete="off"
              />
              <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
                <ArrowUp size={18} strokeWidth={2.2} />
              </button>
            </form>
          </div>
        </div>
      </ScrollIn>

      <style jsx>{`
        .ask {
          --title: #ffffff;
          --text: rgba(255, 255, 255, 0.9);
          --muted: rgba(255, 255, 255, 0.65);
          --line: rgba(255, 255, 255, 0.14);
          --panel: rgba(255, 255, 255, 0.035);
          --bubble: rgba(255, 255, 255, 0.08);
          --accent: #c8ff5c;
          --on-accent: #0a1200;
          --link: #c8ff5c;
          --shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
          display: grid;
          grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
          gap: clamp(32px, 5vw, 72px);
          align-items: start;
        }

        .ask.is-light {
          --title: #14260a;
          --text: #1f3312;
          --muted: #55664a;
          --line: rgba(30, 62, 8, 0.14);
          --panel: #ffffff;
          --bubble: #e6f5c6;
          --accent: #4a7511;
          --on-accent: #ffffff;
          --link: #4a7511;
          --shadow: 0 24px 60px rgba(30, 62, 8, 0.12);
        }

        .ask-title {
          color: var(--title);
        }

        .ask-lead {
          color: var(--muted);
        }

        .ask-lead a {
          color: var(--link);
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .ask-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin: 28px 0 0;
          padding: 10px 18px;
          border: 1px solid var(--line);
          border-radius: 999px;
          color: var(--muted);
          font-size: 14px;
        }

        .ask-badge span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--accent);
        }

        .ask-knot {
          width: min(100%, 300px);
          margin: 12px auto 0;
        }

        .ask-panel {
          display: flex;
          flex-direction: column;
          height: clamp(540px, 74vh, 660px);
          overflow: hidden;
          border: 1px solid var(--line);
          border-radius: 22px;
          background: var(--panel);
          box-shadow: var(--shadow);
        }

        .ask-thread {
          position: relative;
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 16px;
          overflow-y: auto;
          padding: 32px;
        }

        /* Hand scrolling back to the page at either end of the chat */
        .ask-thread[data-lenis-prevent] {
          overscroll-behavior: auto;
        }

        .ask-message {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }

        .ask-message.is-user {
          justify-content: flex-end;
        }

        .ask-message img {
          flex-shrink: 0;
          width: 46px;
          height: 46px;
          border: 1px solid var(--line);
          border-radius: 50%;
          object-fit: cover;
        }

        .ask-message p {
          max-width: 82%;
          margin: 0;
          padding: 13px 18px;
          border-radius: 20px;
          background: var(--bubble);
          color: var(--text);
          font-size: 15.5px;
          line-height: 1.55;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .ask-message.is-user p {
          background: var(--accent);
          color: var(--on-accent);
        }

        .ask-typing {
          display: flex;
          gap: 5px;
        }

        .ask-typing span {
          width: 7px;
          height: 7px;
          margin: 8px 0;
          border-radius: 50%;
          background: var(--muted);
          animation: ask-blink 1s ease-in-out infinite;
        }

        .ask-typing span:nth-child(2) {
          animation-delay: 0.15s;
        }

        .ask-typing span:nth-child(3) {
          animation-delay: 0.3s;
        }

        @keyframes ask-blink {
          0%,
          100% {
            opacity: 0.25;
          }
          50% {
            opacity: 1;
          }
        }

        .ask-suggestions {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          margin: auto 0 0;
          padding: 0;
          list-style: none;
        }

        .ask-suggestions button {
          padding: 11px 20px;
          border: 1px dashed var(--line);
          border-radius: 999px;
          background: none;
          color: var(--muted);
          font-size: 14px;
          text-align: left;
          transition: border-color 200ms ease, color 200ms ease;
        }

        .ask-suggestions button:hover {
          border-color: var(--accent);
          color: var(--link);
        }

        .ask-bar {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 14px 18px;
          border-top: 1px solid var(--line);
        }

        .ask-links {
          display: flex;
          gap: 4px;
          padding-right: 12px;
          border-right: 1px solid var(--line);
        }

        .ask-links a {
          display: flex;
          padding: 9px;
          border-radius: 10px;
          color: var(--muted);
          transition: color 200ms ease;
        }

        .ask-links a:hover {
          color: var(--link);
        }

        form {
          display: flex;
          flex: 1;
          align-items: center;
          gap: 8px;
          min-width: 0;
          padding: 4px 5px 4px 16px;
          border: 1px solid var(--line);
          border-radius: 14px;
          transition: border-color 200ms ease;
        }

        form:focus-within {
          border-color: var(--accent);
        }

        input {
          flex: 1;
          min-width: 0;
          height: 38px;
          border: 0;
          outline: 0;
          background: none;
          color: var(--text);
          font-size: 16px;
        }

        input::placeholder {
          color: var(--muted);
        }

        form button {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: var(--accent);
          color: var(--on-accent);
          transition: opacity 200ms ease;
        }

        form button:disabled {
          opacity: 0.3;
          cursor: default;
        }

        @media (max-width: 1023px) {
          .ask {
            grid-template-columns: minmax(0, 1fr);
          }

          .ask-knot {
            display: none;
          }
        }

        /* Narrowest phones: give the message box the room; the same links are in the footer */
        @media (max-width: 360px) {
          .ask-bar .ask-links {
            display: none;
          }
        }

        @media (max-width: 600px) {
          .ask-panel {
            height: min(520px, 74vh);
            height: min(520px, 74svh);
          }

          /* Comfortable thumb targets */
          .ask-links a {
            display: flex;
            align-items: center;
            justify-content: center;
            min-width: 36px;
            min-height: 44px;
          }

          .ask-bar form button {
            width: 40px;
            height: 40px;
          }

          .ask-suggestions button {
            min-height: 40px;
            padding: 8px 14px;
            font-size: 13px;
          }

          .ask-thread {
            padding: 18px;
          }

          .ask-message {
            gap: 10px;
          }

          .ask-message img {
            width: 34px;
            height: 34px;
          }

          .ask-message p {
            font-size: 14.5px;
          }

          .ask-bar {
            gap: 8px;
            padding: 10px;
          }

          .ask-links {
            gap: 0;
            padding-right: 4px;
          }

          .ask-links a {
            padding: 7px;
          }
        }
      `}</style>
    </div>
  )
}
