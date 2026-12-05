# Mohammed Shaaz — Portfolio

My personal portfolio: experience, projects, certificates and an AI assistant that answers questions about my work.

**Live site:** [shxz7.vercel.app](https://shxz7.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-13.5-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)

## Preview

| Dark | Light |
|:---:|:---:|
| ![Home page in the dark theme](public/reference/home-dark.png) | ![Home page in the light theme](public/reference/home-light.png) |

## Featured projects

| Project | What it is | Links |
|---|---|---|
| **AutoFlow** | AI-native workflow automation platform | [Live](https://autoflow-sage.vercel.app) · [Code](https://github.com/SHXZ7/autofloww) |
| **Neurostream** | EEG device interface for Menteve (freelance) | — |
| **MedPrompt+** | RAG-based health assistant | [Code](https://github.com/SHXZ7/medprompt) |
| **Safar** | Voice-first Kerala trip planner (mobile app) | [Code](https://github.com/SHXZ7/safar) |
| **seat.view** | 3D stadium seat preview | [Live](https://seats-view.pages.dev/) · [Code](https://github.com/SHXZ7/seats.view) |
| **MotorGuard** | IoT and AI predictive maintenance | [Code](https://github.com/SHXZ7/MotorGuard-AI) |
| **LLM Evaluation Platform** | Prompt regression and drift detection | [Code](https://github.com/SHXZ7/llm-eval-platform) |
| **Olist BI** | E-commerce analytics with SQL and Power BI | — |

## What's on the site

- **Sections:** hero, about, skills, services, experience timeline, stats, projects, certificates and contact
- **Projects:** stacked cards on larger screens and a swipeable showcase on phones, each with a details pop-up and its own page under `/project/<slug>`
- **AI assistant:** a chat in the contact section, powered by Groq
- **Themes:** dark and light, remembered between visits
- **Motion:** smooth scrolling, scroll-driven reveals and a cursor trail
- **Extras:** full-screen menu, CV download and an IBM course syllabus viewer
- **Private stats:** a password-protected page at `/stats` with visits, sources, project interest and insights

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 13.5 (Pages Router), React 18 |
| Styling | Tailwind CSS 3, styled-jsx |
| Animation | Framer Motion, GSAP, Lenis |
| Icons | Lucide, [Devicon](https://devicon.dev) logos |
| Fonts | General Sans and Clash Display (Fontshare) |
| AI | Groq API |
| Analytics | Vercel Analytics and Speed Insights, plus a private stats page on Upstash Redis |

## Getting started

You need Node.js 16.14 or newer.

```bash
git clone https://github.com/SHXZ7/portfolio.git
cd portfolio
npm install
npm run dev       # http://localhost:3000
```

To build and run the production version:

```bash
npm run build
npm start
```

### Environment variables

The chat assistant needs a [Groq](https://console.groq.com) API key. Create `.env.local` in the project root:

```bash
GROQ_API_KEY=your_key_here
# GROQ_MODEL=optional_model_to_try_first
```

The rest of the site works without it. The stats page has its own settings, described next.

## Private stats page

`/stats` shows how the site is used: visits and page views per day, where visits come from, phones against desktops, countries, how far down the home page people scroll, which projects they open, and clicks on demos, code, the CV, the chat and contact links. It also writes short insights, such as changes against the previous period and projects nobody opened.

It is locked with a password. Only daily totals are stored: no names, IP addresses or visitor cookies. Browsers that send Do Not Track or Global Privacy Control are not counted, and neither are your own visits on a device where you have signed in to the stats page.

To turn it on in Vercel:

1. Open the project, go to **Storage**, and add **Upstash for Redis** from the Marketplace (the free plan is enough). Connect it to the project; this sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. Under **Settings → Environment Variables**, add `STATS_PASSWORD` with a long password. Mark it sensitive.
3. Redeploy, then open `/stats` and sign in.

| Variable | Needed for | Notes |
|---|---|---|
| `STATS_PASSWORD` | signing in to `/stats` | Without it the page stays locked. Changing it signs out every device. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | storing the counts | Set by the Upstash integration. `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` also work. |
| `STATS_TIME_ZONE` | where days start and end | Optional. Defaults to `Asia/Kolkata`. |

Locally, `npm run dev` counts in memory when no Redis is set, so you can try the page; add `STATS_PASSWORD` to `.env.local` to sign in. Countries only appear on Vercel.

To credit a link you share, add `?from=` to it, for example `https://shxz7.vercel.app/?from=resume`.

## Project layout

```text
pages/
  index.js              home page, with experience, certificates and stats data
  project/[slug].js     one page per project
  stats.js              private stats page
  api/chat.js           AI assistant endpoint
  api/count.js          receives anonymous visit counts
  api/stats.js          password check and stats data
components/             page sections and effects
lib/projectsData.js     project content
lib/track.js            visit counting in the browser
lib/stats/              stats storage, password and shared lists
public/project/covers/  project cover images
public/certificates/    certificate PDFs
public/cv/              CV download
styles/globals.css      global styles
```

## Adding a project

1. Add a cover image (1600 × 1029) to `public/project/covers/`.
2. Add an entry with a unique `id` and `slug` to `PROJECTS` in `lib/projectsData.js`. The order there is the order on the site.
3. The home page, project pages and AI assistant all read from that list.

To keep a project off the home page, exclude its `id` in the `FEATURED` filter in `components/ProjectsSection.jsx`.

## Connect

[GitHub](https://github.com/SHXZ7) · [LinkedIn](https://www.linkedin.com/in/mohammed-shaaz-098a1628b/)
