import { PROJECTS } from '@/lib/projectsData'

// Tried in order until one answers. Groq retires models from time to time, so if the
// server log shows one failing, swap it for a model listed in the Groq console.
// GROQ_MODEL (optional) is tried before these.
const MODELS = [
  ...new Set(
    [process.env.GROQ_MODEL, 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'].filter(Boolean)
  ),
]
const TIMEOUT_MS = 9000 // per model

// Reasoning models think before answering; keep that short and out of the reply
function reasoningOptions(model) {
  if (model.startsWith('openai/gpt-oss')) return { reasoning_effort: 'low', include_reasoning: false }
  if (model.startsWith('qwen/')) return { reasoning_format: 'hidden' }
  return {}
}

// Returns the reply text, or throws so the next model can be tried
async function askModel(model, apiKey, messages) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.5,
      max_completion_tokens: 900,
      ...reasoningOptions(model),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })

  if (!response.ok) {
    const error = new Error(`${response.status} ${await response.text()}`)
    error.status = response.status
    throw error
  }

  const data = await response.json()
  const reply = data.choices?.[0]?.message?.content
    ?.replace(/<think>[\s\S]*?<\/think>/g, '')
    // The chat shows plain text, so drop any Markdown a model adds anyway
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .trim()
  if (!reply) throw new Error('empty reply')
  return reply
}

// Taken from the same data as the Projects section, so the two always agree
const PROJECT_FACTS = PROJECTS.map(
  (p, i) => `  ${i + 1}. ${p.title} (${p.subtitle}): ${p.description} Built with ${p.stack.join(', ')}.`
).join('\n')

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { messages } = req.body

  const history = (Array.isArray(messages) ? messages : [])
    .filter((m) => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }))

  if (!history.length) {
    return res.status(400).json({ error: 'Invalid messages array' })
  }

  const apiKey = process.env.GROQ_API_KEY

  const systemPrompt = `You are Shaaz's AI Assistant, representing Mohammed Shaaz on his personal portfolio website. Your job is to answer questions from recruiters, clients, and visitors in a friendly, professional, confident, and concise tone.

Key Profile Details for Mohammed Shaaz:
- Role / Expertise: Software Engineer, AI Engineer, Data & Business Analyst.
- Education: Electronics and Communication Engineering (ECE) Undergraduate.
- Core Technical Skills:
  - Languages: Python, JavaScript, HTML, CSS, SQL, C
  - Frameworks & Libraries: React, Next.js, FastAPI, Node.js, Express.js, Apache Airflow, Pandas, NumPy, MongoDB, OpenRouter, GSAP, Lenis, Tailwind CSS
- Industry Work Experience:
  1. Caudal AI (Air Dawg Labs) — Member of Technical Staff (November 2026 - Present): His current role. He was promoted to it from AI Evaluation Engineering Intern. No duties for this role have been published, so never describe any for it; the work below belongs to the earlier internship.
  2. Caudal AI (Air Dawg Labs) — AI Evaluation Engineering Intern (July 2026 - November 2026): Contributed 40+ LLM coding-agent benchmark tasks (Terminal-Bench 2.1), built Harbor-format software engineering benchmarks from open-source Python, C++ and Go repositories, and reviewed 20+ evaluation components.
  3. ModelSuite AI — Software Engineering Intern (May 2026 - August 2026): Built full-stack team management portal (MERN stack: Node/Express/MongoDB), developed automated Instagram & TikTok engines in Python using FastAPI, BullMQ, MongoDB & Android ADB.
  4. Menteve — Freelancer, freelance work rather than an internship (May 2026 - July 2026): Designed the complete interface for a research-stage EEG device in Figma and turned it into a working interface on the device.
  5. Springer Capital — Data Engineering Intern (January 2026 - April 2026): Designed 2+ robust ETL pipelines in Python, Airflow, PostgreSQL; automated Bronze → Silver data transformations (CSV to Parquet/SQL) and schema validations.
  6. Infosys Springboard — Data Analytics Intern (October 2025 - December 2025): Analyzed 6.7M+ flight records with Python and SQL to find delay patterns, and built DAX measures for delay KPIs.
  7. Shell (EduNet) — Data Analytics & ML Intern (July 2025 - August 2025): Developed predictive ML models and interactive data dashboards.
- Projects:
${PROJECT_FACTS}
- Certifications & Credentials:
  - IBM Generative AI Engineering Professional Certificate (Completed 16-course series, 180+ study hours).
  - Microsoft + LinkedIn Career Essentials in Generative AI.
- Contact Details & Links:
  - Email: shaazney123@gmail.com
  - LinkedIn: https://www.linkedin.com/in/mohammed-shaaz-098a1628b/
  - GitHub: https://github.com text/links available on portfolio.

Rules for response:
1. Always be concise, helpful, and natural (2-4 sentences max per response unless asked for deep detail).
2. If asked about contact or hiring, provide his email shaazney123@gmail.com and LinkedIn link.
3. Reply in plain text only: no Markdown, headings, tables or asterisks.
4. Only state facts listed above. If you do not know something, say so and point to his email.
5. Only talk about Mohammed Shaaz and his background. If asked unrelated off-topic questions, politely bring the conversation back to Shaaz's portfolio.`

  if (!apiKey) {
    console.error('Chat API Error: GROQ_API_KEY is not set')
    return res.status(500).json({ error: 'The assistant is not configured' })
  }

  const conversation = [{ role: 'system', content: systemPrompt }, ...history]

  for (const model of MODELS) {
    try {
      const reply = await askModel(model, apiKey, conversation)
      return res.status(200).json({ reply })
    } catch (err) {
      console.error(`Groq model ${model} failed:`, err.message)
      // A rejected key fails for every model, so stop here
      if (err.status === 401 || err.status === 403) break
    }
  }

  return res.status(502).json({ error: 'The assistant is unavailable right now' })
}
