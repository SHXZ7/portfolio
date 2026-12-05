import { useEffect, useState } from 'react'
import { watchSections } from '../lib/track'
import { SECTIONS } from '../lib/stats/shared'
import Head from 'next/head'
import { motion } from 'framer-motion'
import Aurora from '../components/Aurora'
import StatsRail from '../components/StatsRail'
import CinematicThemeSwitcher from '../components/CinematicThemeSwitcher'
import DownloadCVButton from '../components/DownloadCVButton'
import Typewriter from '../components/Typewriter'
import HeroSection from '../components/HeroSection'
import AboutReveal from '../components/AboutReveal'
import ProjectsSection from '../components/ProjectsSection'
import ScrollIn from '../components/ScrollIn'
import CertificatesSection from '../components/CertificatesSection'
import SyllabusSheet from '../components/SyllabusSheet'
import SiteMenu from '../components/SiteMenu'
import AskSection from '../components/AskSection'
import ServicesSection from '../components/ServicesSection'
import SkillsSection from '../components/SkillsSection'
import ExperienceSection from '../components/ExperienceSection'

export default function Home() {
  const [showCourseDetails, setShowCourseDetails] = useState(false)
  const [activeIbmPhase, setActiveIbmPhase] = useState(1)
  const [theme, setTheme] = useState('dark')

  const ibmPhases = [
    {
      id: 1,
      title: "Phase 1: Foundations",
      subtitle: "AI & Python Basics",
      description: "Getting started with core AI concepts, prompt engineering, and Python programming fundamentals.",
      courses: [1, 2, 3, 4]
    },
    {
      id: 2,
      title: "Phase 2: Analytics & ML",
      subtitle: "Data & Model Engineering",
      description: "Developing Flask APIs, cleaning datasets, analyzing data with Pandas/NumPy, and training machine learning models.",
      courses: [5, 6, 7, 8]
    },
    {
      id: 3,
      title: "Phase 3: Deep Learning",
      subtitle: "Neural Networks & NLP",
      description: "Deep learning models, Transformers architecture, text embeddings, and foundational NLP language models.",
      courses: [9, 10, 11, 12]
    },
    {
      id: 4,
      title: "Phase 4: AI Agents",
      subtitle: "Fine-Tuning & Capstones",
      description: "Advanced model tuning, parameter efficient learning, building fully custom AI Agents, RAG, and LangChain integration.",
      courses: [13, 14, 15, 16]
    }
  ]


  const mobileIntroWords = [
    "Hi, I'm Mohammed Shaaz.",
    'Software Engineer - Frontend / Backend.',
    'I build production web applications.'
  ]



  useEffect(() => {
    if (typeof window === 'undefined') return

    const storedTheme = localStorage.getItem('theme')
    if (storedTheme === 'light' || storedTheme === 'dark') {
      setTheme(storedTheme)
    }

    const handleThemeChange = (event) => {
      const nextTheme = event.detail
      if (nextTheme === 'light' || nextTheme === 'dark') {
        setTheme(nextTheme)
      }
    }

    const handleStorage = (event) => {
      if (event.key === 'theme' && (event.newValue === 'light' || event.newValue === 'dark')) {
        setTheme(event.newValue)
      }
    }

    window.addEventListener('theme-change', handleThemeChange)
    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener('theme-change', handleThemeChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  // Counts how far visits get down the page, for the private /stats page
  useEffect(() => watchSections(SECTIONS.map((section) => section.id)), [])

  useEffect(() => {
    if (typeof document === 'undefined') return

    const pageBg = theme === 'dark' ? '#0f0f0f' : '#f8f9fa'
    document.documentElement.style.backgroundColor = pageBg
    document.body.style.backgroundColor = pageBg
  }, [theme])

  // Lock scroll when modal is open
  useEffect(() => {
    if (showCourseDetails) {
      document.body.classList.add('modal-open')
      document.documentElement.classList.add('modal-open')
      if (typeof window !== 'undefined' && window.lenis) {
        window.lenis.stop()
      }
    } else {
      document.body.classList.remove('modal-open')
      document.documentElement.classList.remove('modal-open')
      if (typeof window !== 'undefined' && window.lenis) {
        window.lenis.start()
      }
    }
    return () => {
      document.body.classList.remove('modal-open')
      document.documentElement.classList.remove('modal-open')
      if (typeof window !== 'undefined' && window.lenis) {
        window.lenis.start()
      }
    }
  }, [showCourseDetails])

const services = [
  {
    id: 'software-development',
    title: 'Software Development',
    description: `I build production-grade full-stack web applications, REST APIs, and scalable backends. My core experience includes:

• Developing responsive frontends with Next.js, React, TypeScript, and Tailwind CSS
• Engineering REST APIs and microservices using FastAPI, Node.js, Express, and Redis
• Managing MongoDB and PostgreSQL databases (MERN & Python backends) with Docker containerization
• Building scalable platforms such as AutoFlow, team management portals, and IoT telemetry dashboards
• Leveraging modern engineering tools (Cursor, Claude, Copilot) for efficient, production-ready code delivery`
  },
  {
    id: 'ai-engineer',
    title: 'AI Engineer',
    description: `I design and deploy AI-powered applications, RAG pipelines, and machine learning systems. My expertise includes:

• Building end-to-end RAG pipelines for PDF/image parsing, OCR vitals extraction, and contextual document Q&A
• Integrating LLMs (OpenAI, Claude) for natural language prompt execution and automated workflow planning
• Developing and training ML models (XGBoost, Random Forest, Scikit-learn) with real-time FastAPI endpoints
• Implementing predictive maintenance classification, health risk scoring, and rule-based fallback systems
• IBM Certified in Generative AI Engineering & 2x Hackathon Winner`
  },
  {
    id: 'business-data-analyst',
    title: 'Business / Data Analyst',
    description: `I engineer data pipelines, transform raw data into analytics-ready datasets, and deliver data-driven insights. Key work includes:

• Building and orchestrating end-to-end ETL pipelines using Python, Apache Airflow, and PostgreSQL
• Designing Bronze → Silver data transformation architectures (converting raw CSVs into Parquet & SQL datasets)
• Automating data validation and schema checks across 5+ pipeline stages to guarantee data quality and reliability
• Performing data preprocessing, feature analysis, and statistical reporting with Pandas, NumPy, and SQL
• Converting complex system telemetry and operational metrics into actionable business dashboards`
  }
]

const stats = [
  {
    id: 'internships',
    label: 'Internships completed',
    value: '5',
    description: 'AI, full stack and data'
  },
  {
    id: 'months',
    label: 'Months of experience',
    value: '8+',
    description: 'Across my internships'
  },
  {
    id: 'projects',
    label: 'Projects completed',
    value: '10+',
    description: 'Web apps and ML models'
  },
  {
    id: 'certificates',
    label: 'Certificates earned',
    value: '10',
    description: 'Courses and credentials'
  },
  {
    id: 'hackathons-won',
    label: 'Hackathons won',
    value: '2',
    description: 'Competition victories'
  },
  {
    id: 'events',
    label: 'Events joined',
    value: '5+',
    description: 'Hackathons and contests'
  }
]

const certifications = [
  {
    id: 8,
    title: 'Deep Learning',
    issuer: 'NPTEL, IIT Ropar (Elite Grade)',
    date: '2026',
    certificateUrl: '/certificates/deep-learning.pdf'
  },
  {
    id: 1,
    title: 'Career Essentials in Generative AI',
    issuer: 'Microsoft + LinkedIn',
    date: '2024',
    certificateUrl: '/certificates/genai.pdf'
  },
  {
    id: 2,
    title: 'Introduction to Machine Learning',
    issuer: 'NPTEL',
    date: '2025',
    certificateUrl: '/certificates/Introduction to Machine Learning.pdf'
  },
  {
    id: 3,
    title: 'Data Analysis with Python',
    issuer: 'FreeCodeCamp',
    date: '2023',
    certificateUrl: '/certificates/fcc.pdf'
  },
  {
    id: 4,
    title: 'Data Science for Engineers',
    issuer: 'NPTEL (Elite Grade)',
    date: '2025',
    certificateUrl: '/certificates/dfe.pdf'
  },
  {
    id: 5,
    title: 'Full Stack Development Bootcamp',
    issuer: 'Dev Town',
    date: '2024',
    certificateUrl: '/certificates/devtown2.pdf'
  },
  {
    id: 6,
    title: 'Data Science Bootcamp',
    issuer: 'GeeksforGeeks',
    date: '2024',
    certificateUrl: '/certificates/geek.pdf'
  },
  {
    id: 7,
    title: 'Master Data Analysis',
    issuer: 'Udemy',
    date: '2024',
    description: 'Python, SQL, Power BI, AWS',
    certificateUrl: '/certificates/data.pdf'
  }
]

const experience = [
  {
    id: 'caudal-mts',
    company: 'Caudal AI (Air Dawg Labs)',
    role: 'Member of Technical Staff',
    year: '2026',
    dates: 'Nov 2026 – Present',
    badges: ['Current', 'Promoted'],
    achievements: [
      'Promoted from AI Evaluation Engineering Intern to Member of Technical Staff.'
    ]
  },
  {
    id: 'caudal-intern',
    company: 'Caudal AI (Air Dawg Labs)',
    role: 'AI Evaluation Engineering Intern',
    year: '2026',
    dates: 'Jul – Nov 2026',
    achievements: [
      'Contributed 40+ LLM coding-agent benchmark tasks (Terminal-Bench 2.1), analyzing model failures, task difficulty, test coverage, oracle correctness, specification quality, and reproducibility.',
      'Built Harbor-format software engineering benchmarks from real-world open-source Python, C++, and Go repositories, with behavioral specifications, automated testing, and reproducible evaluation environments.',
      'Reviewed and improved 20+ evaluation components covering Docker environments, automated testing, Git workflows, and behavioral verification.'
    ]
  },
  {
    id: 1,
    company: 'ModelSuite AI',
    role: 'Software Engineering Intern',
    year: '2026',
    dates: 'May – Aug 2026',
    achievements: [
      'Built a full-stack team management portal using Node.js, Express.js, and MongoDB (MERN stack), streamlining daily operations and communication tracking for remote agency teams.',
      'Scaled a Python-based Instagram/TikTok automation platform using FastAPI, BullMQ, and MongoDB, managing 20+ real devices via ADB with automated job scheduling and execution.',
      'Collaborated within a 10-person engineering team to ship the full automation platform in one month, leveraging AI-assisted development tools (Cursor, Claude, Copilot).'
    ]
  },
  {
    id: 'menteve',
    company: 'Menteve',
    role: 'Freelancer',
    year: '2026',
    dates: 'May – Jul 2026',
    badges: ['Freelance'],
    achievements: [
      'Designed the complete interface for a research-stage EEG device in Figma.',
      'Turned the design into a working interface on the device itself.',
      'Studied an unfamiliar tech stack before building on it.'
    ]
  },
  {
    id: 2,
    company: 'Springer Capital',
    role: 'Data Engineering Intern',
    year: '2026',
    dates: 'Jan – Apr 2026',
    achievements: [
      'Built and orchestrated 3+ end-to-end ETL pipelines using Python, Apache Airflow, and PostgreSQL, ingesting and processing structured data from multiple sources on a daily automated schedule',
      'Designed data transformation workflows converting raw CSV data into analytics-ready Parquet and SQL datasets (Bronze to Silver architecture)',
      'Implemented automated data validation and schema checks across 5+ pipeline stages, ensuring data quality and reliability with zero manual intervention through Airflow-scheduled execution'
    ]
  },
  {
    id: 3,
    company: 'Infosys Springboard',
    role: 'Data Analytics Intern',
    year: '2025',
    dates: 'Oct – Dec 2025',
    achievements: [
      'Analyzed 6.7M+ flight records using Python and SQL to identify delay patterns across weather, carrier operations, and seasonal trends.',
      'Built analytical queries and feature engineering pipelines to investigate data issues and generate insights, identifying 7.4× higher winter cancellations and 2.8× holiday delay impact.',
      'Built DAX calculated measures for delay percentages and performance KPIs, presenting findings through data storytelling to highlight key operational inefficiencies for stakeholder reporting.'
    ]
  },
  {
    id: 4,
    company: 'EduNet (Shell)',
    role: 'Data Analytics & ML Intern',
    year: '2025',
    dates: 'Jul – Aug 2025',
    achievements: [
      'Performed full EDA on carbon emissions dataset',
      'Trained predictive ML models and produced interactive analyses',
      'Delivered insights using Python-based visualization dashboards'
    ]
  }
]

const ibmCourses = [
  { id: 1, name: 'Introduction to Artificial Intelligence (AI)', duration: '12 hours', grade: 'Not started', certificateUrl: '/ibm/genai1.pdf' },
  { id: 2, name: 'Generative AI: Introduction and Applications', duration: '8 hours', grade: 'Not started', certificateUrl: '/ibm/genai2.pdf' },
  { id: 3, name: 'Generative AI: Prompt Engineering Basics', duration: '9 hours', grade: 'Not started', certificateUrl: '/ibm/genai3.pdf' },
  { id: 4, name: 'Python for Data Science, AI & Development', duration: '25 hours', grade: 'Not started', certificateUrl: '/ibm/genai4.pdf' },
  { id: 5, name: 'Developing AI Applications with Python and Flask', duration: '11 hours', grade: 'Not started', certificateUrl: '/ibm/genai5.pdf' },
  { id: 6, name: 'Building Generative AI-Powered Applications with Python', duration: '14 hours', grade: 'Not started', certificateUrl: '/ibm/genai6.pdf' },
  { id: 7, name: 'Data Analysis with Python', duration: '17 hours', grade: 'Not started', certificateUrl: '/ibm/genai7.pdf' },
  { id: 8, name: 'Machine Learning with Python', duration: '20 hours', grade: 'Not started', certificateUrl: '/ibm/genai8.pdf' },
  { id: 9, name: 'Introduction to Deep Learning & Neural Networks with Keras', duration: '10 hours', grade: 'Not started', certificateUrl: '/ibm/genai9.pdf' },
  { id: 10, name: 'Generative AI and LLMs: Architecture and Data Preparation', duration: '5 hours', grade: 'Not started', certificateUrl: '/ibm/genai10.pdf' },
  { id: 11, name: 'Gen AI Foundational Models for NLP & Language Understanding', duration: '9 hours', grade: 'Not started', certificateUrl: '/ibm/genai11.pdf' },
  { id: 12, name: 'Generative AI Language Modeling with Transformers', duration: '9 hours', grade: 'Not started', certificateUrl: '/ibm/genai12.pdf' },
  { id: 13, name: 'Generative AI Engineering and Fine-Tuning Transformers', duration: '8 hours', grade: 'Not started', certificateUrl: '/ibm/genai13.pdf' },
  { id: 14, name: 'Generative AI Advance Fine-Tuning for LLMs', duration: '9 hours', grade: 'Not started', certificateUrl: '/ibm/genai14.pdf' },
  { id: 15, name: 'Fundamentals of AI Agents Using RAG and LangChain', duration: '7 hours', grade: 'Not started', certificateUrl: '/ibm/genai15.pdf' },
  { id: 16, name: 'Project: Generative AI Applications with RAG and LangChain', duration: '9 hours', grade: 'Not started', certificateUrl: '/ibm/genai16.pdf' }
]

  return (
    <>
      {/* Colours the phone browser's bars to match the theme */}
      <Head>
        <meta name="theme-color" content={theme === 'dark' ? '#040d00' : '#eff6e1'} />
      </Head>

      <SiteMenu theme={theme} onThemeChange={setTheme} />

      {/* ─── STICKY HERO FOR CURTAIN REVEAL ─── */}
      <div className="hero-frame relative w-full z-10">
        <div className="sticky top-0 left-0 w-full h-full overflow-hidden">
          <HeroSection theme={theme} onThemeChange={setTheme} />
        </div>
      </div>

      {/* About Section */}
      <div 
        id="about" 
        className={`relative z-20 overflow-clip transition-colors duration-700 ${
          theme === 'dark' 
            ? 'bg-gradient-to-b from-[#050f00] via-[#0a1200] to-[#030800] text-white md:shadow-[0_-25px_60px_rgba(0,0,0,0.35)]' 
            : 'bg-[#eff6e1] text-[#14260a]'
        }`}
      >
        <div className="container mx-auto px-6 pb-20 md:pb-32 relative z-10">
          <div className="max-w-6xl mx-auto">
            <AboutReveal theme={theme} />

            {/* Skills Section */}
            <SkillsSection theme={theme} />

            {/* Services (Redesigned Offerings) */}
            <div id="expertise" className="mt-32">
              <ScrollIn>
              <ServicesSection services={services} theme={theme} />
              </ScrollIn>
            </div>
          </div>
        </div>
      </div>

      {/* Work Experience & Stats Section */}
      <div 
        id="experience" 
        className={`relative overflow-x-clip scroll-mt-20 transition-colors duration-700 ${
          theme === 'dark'
            ? 'bg-[#030800] text-white'
            : 'bg-[#eff6e1] text-[#14260a]'
        }`}
      >
        <div className="container mx-auto px-6 py-10 md:py-20 relative z-10">
          <div className="max-w-6xl mx-auto">
            {/* Work Experience Timeline */}
            <ExperienceSection roles={experience} theme={theme} />

          </div>
        </div>

        {/* Stats: pinned panels that move sideways */}
        <StatsRail stats={stats} theme={theme} />
      </div>

      <ProjectsSection theme={theme} />

      {/* Achievements & Certifications Section */}
      <div 
        id="achievements" 
        className={`relative overflow-clip scroll-mt-20 transition-colors duration-700 ${
          theme === 'dark'
            ? 'bg-[#030800] text-white'
            : 'bg-[#eff6e1] text-[#14260a]'
        }`}
      >
        <div className="container mx-auto px-6 py-10 md:py-20 relative z-10">
          <div className="max-w-6xl mx-auto">
            {/* Achievements Header */}
            <ScrollIn>
              <div className="type-header">
                <h2 className={`type-title ${
                  theme === 'dark' ? 'text-white' : 'text-[#14260a]'
                }`}>
                  Achievements & Certifications
                </h2>
                <p className={`type-lead ${
                  theme === 'dark' ? 'text-white/70' : 'text-[#37492b]'
                }`}>
                  Academic honors and professional certifications that showcase my commitment to continuous learning and advanced technical skill development.
                </p>
              </div>
            </ScrollIn>

            {/* Certificates: IBM spotlight beside the list */}
            <CertificatesSection
              certifications={certifications}
              courseCount={ibmCourses.length}
              // "Phase 1: Foundations" is shown as "Foundations"
              phases={ibmPhases.map((phase) => phase.title.replace(/^Phase \d+:\s*/, ''))}
              theme={theme}
              onSyllabus={() => setShowCourseDetails(true)}
            />
          </div>
        </div>
      </div>

      {/* Contact Section - Add before closing fragment */}
      <div id="contact" className={`relative overflow-clip transition-colors duration-700 ${
        theme === 'dark'
          ? 'bg-[#030800] text-white'
          : 'bg-[#eff6e1] text-[#14260a]'
      }`}>
        <div className="container mx-auto px-6 py-16 md:py-28">
          <div className="max-w-6xl mx-auto">
            <AskSection theme={theme} />
          </div>
        </div>

        {/* Footer Section */}
        <footer className={`border-t ${
          theme === 'dark' ? 'border-white/10' : 'border-[#1e3e08]/15'
        }`}>
          {/* Main Footer Section */}
          <div className={`py-8 ${
            theme === 'dark' ? 'bg-[#a8d949]' : 'bg-[#8ec438]'
          }`}>
            <div className="container mx-auto px-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                {/* Left: Contact Info */}
                <div className="flex flex-col md:flex-row gap-6 text-center md:text-left">
                  <div>
                    <p className="text-xs font-semibold text-black/60 uppercase tracking-wider mb-1">Email :</p>
                    <a 
                      href="mailto:shaazney123@gmail.com" 
                      className="inline-block py-2 md:py-0 text-sm md:text-base font-semibold text-black hover:underline transition-all duration-300"
                    >
                      shaazney123@gmail.com
                    </a>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-black/60 uppercase tracking-wider mb-1">Call Today :</p>
                    <a 
                      href="tel:+916282984460" 
                      className="inline-block py-2 md:py-0 text-sm md:text-base font-semibold text-black hover:underline transition-all duration-300"
                    >
                      +91 6282984460
                    </a>
                  </div>
                </div>

                {/* Right: Social Icons */}
                <div className="flex flex-col md:flex-row items-center gap-3">
                  <p className="text-xs font-semibold text-black/60 uppercase tracking-wider">Social :</p>
                  <div className="flex gap-3">
                    {/* Twitter/X */}
                    <a
                      href="https://www.instagram.com/_shxz7_/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-11 h-11 md:w-9 md:h-9 rounded-full bg-[#5f8d26]/90 hover:bg-[#507920] flex items-center justify-center transition-all duration-300 hover:scale-110"
                    >
                      <svg className="w-4 h-4 text-[#C8FF5C]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                    </a>

                    {/* GitHub */}
                    <a
                      href="https://github.com/SHXZ7"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-11 h-11 md:w-9 md:h-9 rounded-full bg-[#5f8d26]/90 hover:bg-[#507920] flex items-center justify-center transition-all duration-300 hover:scale-110"
                    >
                      <svg className="w-4 h-4 text-[#C8FF5C]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                    </a>

                    {/* LinkedIn */}
                    <a
                      href="https://www.linkedin.com/in/mohammed-shaaz-098a1628b/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-11 h-11 md:w-9 md:h-9 rounded-full bg-[#5f8d26]/90 hover:bg-[#507920] flex items-center justify-center transition-all duration-300 hover:scale-110"
                    >
                      <svg className="w-4 h-4 text-[#C8FF5C]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                      </svg>
                    </a>

                    {/* Dribbble */}
                    <a
                      href="https://leetcode.com/u/SHXZ7/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-11 h-11 md:w-9 md:h-9 rounded-full bg-[#5f8d26]/90 hover:bg-[#507920] flex items-center justify-center transition-all duration-300 hover:scale-110"
                    >
                      <svg className="w-4 h-4 text-[#C8FF5C]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"/>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Copyright Bar - Slightly Darker Green */}
          <div className={`py-4 ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-[#a8d949] to-[#8ec438]'
              : 'bg-gradient-to-r from-[#7ab32e] to-[#6a9c28]'
          }`}>
            <div className="container mx-auto px-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-3 text-xs">
                <p className="text-black/80 font-normal">
                  © Copyright {new Date().getFullYear()}. All Rights Reserved by{' '}
                  <span className="font-normal text-black">Mohammed Shaaz</span>
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-black/80 font-normal">Created by</span>
                  <a 
                    href="https://yourportfolio.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/10 hover:bg-black/20 rounded-full transition-all duration-300"
                  >
                    <div className="w-5 h-5 rounded-full bg-black flex items-center justify-center">
                      <span className="text-[10px] font-normal text-[#C8FF5C]">MS</span>
                    </div>
                    <span className="text-black font-normal text-xs">Mohammed Shaaz</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Course Details Modal - Redesigned split-column progress tracker */}
      {showCourseDetails && (
        <>
        <SyllabusSheet
          phases={ibmPhases}
          courses={ibmCourses}
          theme={theme}
          onClose={() => setShowCourseDetails(false)}
        />
        <div 
          className="hidden md:flex fixed inset-0 z-[9999] items-center justify-center p-4"
          onClick={() => setShowCourseDetails(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md animate-fadeIn" />
          
          {/* Modal Content */}
          <div 
            data-lenis-prevent
            className={`relative rounded-[32px] p-5 sm:p-6 md:p-10 max-w-5xl w-full max-h-[90vh] overflow-y-auto lg:overflow-hidden shadow-2xl animate-slideInUp ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-[#121212] via-[#0d0d0d] to-black border border-blue-500/25'
                : 'bg-white border border-gray-205 shadow-2xl shadow-gray-300'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setShowCourseDetails(false)}
              className={`absolute top-6 right-6 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:rotate-90 group ${
                theme === 'dark'
                  ? 'bg-white/10 hover:bg-white/20'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              <svg className={`w-5 h-5 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Header */}
            <div className={`flex flex-col md:flex-row items-start gap-6 mb-8 pb-6 border-b ${
              theme === 'dark' ? 'border-white/10' : 'border-[#1e3e08]/15'
            }`}>
              <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center flex-shrink-0 p-3.5 shadow-md ${
                theme === 'dark'
                  ? 'bg-white/5 border border-white/10'
                  : 'bg-gradient-to-br from-[#C8FF5C]/30 to-[#8ec438]/15 border border-[#8ec438]/20'
              }`}>
                <img 
                  src="/ibm/ibm.png" 
                  alt="IBM Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1 pr-8 md:pr-0">
                <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                  <span className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${theme === 'dark' ? 'text-white/40' : 'text-gray-500'}`}>
                    Professional Specialization
                  </span>
                  <div className={`px-2.5 py-0.5 rounded-full text-[9px] font-semibold uppercase ${
                    theme === 'dark' ? 'bg-[#C8FF5C]/10 border border-[#C8FF5C]/25 text-[#C8FF5C]' : 'bg-[#8ec438]/10 border border-[#8ec438]/25 text-[#6f9828]'
                  }`}>
                    Authorized by IBM
                  </div>
                </div>
                <h4 className={`text-2xl md:text-3xl font-semibold mb-3 tracking-tight leading-tight ${
                  theme === 'dark' ? 'text-white' : 'text-[#14260a]'
                }`}>
                  IBM Generative AI Engineering Professional Certificate
                </h4>
                <div className="flex flex-wrap items-center gap-4 text-xs font-normal">
                  <div className="flex items-center gap-2">
                    <span className={theme === 'dark' ? 'text-white/60' : 'text-gray-700'}>Curriculum Length: <span className={theme === 'dark' ? 'text-[#C8FF5C]' : 'text-[#6f9828]'} >16 Courses</span></span>
                  </div>
                  <span className="opacity-20">•</span>
                  <span className={theme === 'dark' ? 'text-white/40' : 'text-gray-500'}>180+ Study Hours</span>
                  <span className="opacity-20">•</span>
                  <span className={theme === 'dark' ? 'text-white/40' : 'text-gray-500'}>Status: <span className={theme === 'dark' ? 'text-white/60' : 'text-gray-700'}>Completed</span></span>
                </div>
              </div>
            </div>

            {/* Split dashboard Columns */}
            <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 overflow-y-visible lg:overflow-hidden h-auto lg:h-[calc(90vh-220px)]">
              {/* Mobile Tab Selector */}
              <div className="flex lg:hidden overflow-x-auto gap-2 pb-3 mb-2 scrollbar-none flex-shrink-0">
                {ibmPhases.map((phase) => {
                  const isActive = activeIbmPhase === phase.id;
                  const phaseName = phase.title.split(': ')[1] || phase.subtitle;
                  return (
                    <button
                      key={phase.id}
                      onClick={() => setActiveIbmPhase(phase.id)}
                      className={`px-4 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all duration-300 ${
                        isActive
                          ? theme === 'dark'
                            ? 'bg-[#C8FF5C]/15 border-[#C8FF5C] text-[#C8FF5C] shadow-md shadow-[#C8FF5C]/5'
                            : 'bg-[#8ec438]/15 border-[#8ec438] text-[#5f8420] shadow-sm'
                          : theme === 'dark'
                            ? 'bg-white/5 border-white/10 text-white/70 hover:text-white'
                            : 'bg-gray-50 border-gray-200 text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      Phase {phase.id}: {phaseName}
                    </button>
                  );
                })}
              </div>

              {/* Left Selector Sidebar (Desktop only) */}
              <div className="hidden lg:flex w-[320px] flex-col gap-3 overflow-y-auto pr-1 pb-4 flex-shrink-0">
                <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] mb-1 ${theme === 'dark' ? 'text-white/40' : 'text-gray-500'}`}>
                  Specialization Milestones
                </p>
                {ibmPhases.map((phase) => {
                  const isActive = activeIbmPhase === phase.id;
                  return (
                    <button
                      key={phase.id}
                      onClick={() => setActiveIbmPhase(phase.id)}
                      className={`text-left p-4 rounded-2xl border transition-all duration-300 relative group/btn ${
                        isActive
                          ? theme === 'dark'
                            ? 'bg-[#C8FF5C]/10 border-[#C8FF5C]/40 text-[#C8FF5C] shadow-lg shadow-[#C8FF5C]/5'
                            : 'bg-[#8ec438]/10 border-[#8ec438]/40 text-[#5f8420]'
                          : theme === 'dark'
                            ? 'bg-white/5 border-white/10 hover:border-white/20 text-white/70 hover:text-white'
                            : 'bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700 hover:text-gray-900'
                      }`}
                      style={{ outline: 'none' }}
                    >
                      {/* Left glowing marker indicator */}
                      <div className={`absolute left-0 top-1/4 bottom-1/4 w-[3px] rounded-r-full transition-all duration-300 ${
                        isActive
                          ? theme === 'dark' ? 'bg-[#C8FF5C]' : 'bg-[#8ec438]'
                          : 'bg-transparent'
                      }`} />

                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-[9px] font-semibold uppercase tracking-widest ${isActive ? '' : 'opacity-70'}`}>
                          {phase.title}
                        </span>
                        <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
                          theme === 'dark'
                            ? 'bg-[#C8FF5C]/15 text-[#C8FF5C]'
                            : 'bg-[#8ec438]/15 text-[#6f9828]'
                        }`}>
                          ✓ Done
                        </span>
                      </div>
                      <p className={`text-sm font-normal mb-1 transition-colors duration-300 ${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${isActive ? (theme === 'dark' ? 'text-[#C8FF5C]' : 'text-[#8ec438]') : ''}`}>{phase.subtitle}</p>
                      <p className={`text-[11px] leading-normal line-clamp-2 ${theme === 'dark' ? 'text-white/40 group-hover/btn:text-white/60' : 'text-gray-500'}`}>{phase.description}</p>
                    </button>
                  );
                })}
              </div>

              {/* Right Course cards Panel */}
              <div className="flex-1 overflow-y-visible lg:overflow-y-auto pr-0 lg:pr-2 space-y-3 pb-8 h-auto lg:h-full">
                <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] mb-1 ${theme === 'dark' ? 'text-white/40' : 'text-gray-500'}`}>
                  Milestone Curriculum ({ibmPhases.find(p => p.id === activeIbmPhase)?.courses.length} courses)
                </p>
                {ibmCourses
                  .filter(c => ibmPhases.find(p => p.id === activeIbmPhase)?.courses.includes(c.id))
                  .map((course, idx) => (
                    <motion.div
                      key={course.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.05 }}
                      className={`group rounded-2xl p-4 border transition-all duration-300 ${
                        theme === 'dark'
                          ? 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-[#C8FF5C]/35'
                          : 'bg-gray-50 hover:bg-gray-100 border-gray-205 hover:border-[#8ec438]/45 shadow-sm'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                          {/* Course Number Badge */}
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-normal text-sm transition-all duration-300 ${
                            theme === 'dark'
                              ? 'bg-[#C8FF5C]/10 border border-[#C8FF5C]/25 text-[#C8FF5C] group-hover:bg-[#C8FF5C] group-hover:text-black'
                              : 'bg-[#8ec438]/10 border border-[#8ec438]/25 text-[#6f9828] group-hover:bg-[#8ec438] group-hover:text-white'
                          }`}>
                            {course.id < 10 ? `0${course.id}` : course.id}
                          </div>

                          {/* Course metadata */}
                          <div className="flex-1 min-w-0">
                            <h6 className={`font-semibold text-sm sm:text-base mb-1 tracking-tight transition-colors duration-300 ${
                              theme === 'dark' 
                                ? 'text-white group-hover:text-[#C8FF5C]' 
                                : 'text-gray-900 group-hover:text-[#8ec438]'
                            }`}>
                              {course.name}
                            </h6>
                            <div className="flex items-center gap-3 text-[11px] font-normal">
                              <span className={theme === 'dark' ? 'text-white/45' : 'text-gray-500'}>{course.duration}</span>
                              <span className="opacity-30">•</span>
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-semibold uppercase ${
                                theme === 'dark' ? 'bg-white/5 text-white/65 border border-white/10' : 'bg-gray-100 text-gray-550 border border-gray-200'
                              }`}>Completed</span>
                            </div>
                          </div>
                        </div>

                        {/* View Course Certificate */}
                        <a
                          href={course.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex-shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 hover:scale-[1.03] shadow-md ${
                            theme === 'dark'
                              ? 'bg-[#C8FF5C]/10 hover:bg-[#C8FF5C] border border-[#C8FF5C]/25 text-[#C8FF5C] hover:text-black shadow-black/10'
                              : 'bg-[#8ec438]/10 hover:bg-[#8ec438] border border-[#8ec438]/25 text-[#5f8420] hover:text-white shadow-gray-150'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>View Certificate</span>
                        </a>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>
          </div>
        </div>
        </>
      )}
    </>
  )
}
