export const PROJECTS = [
  {
    id: '01',
    slug: 'autoflow',
    title: 'AutoFlow',
    subtitle: 'AI-Native Workflow Automation Platform',
    tags: ['AI Engineering', 'Full Stack'],
    stack: ['Next.js', 'FastAPI', 'React Flow', 'MongoDB', 'OpenRouter'],
    description:
      'Visual drag-and-drop workflow automation with multi-model AI, scheduled execution, encrypted credentials, and real-time workflow logs.',
    image: '/project/covers/autoflow-v4.png',
    accent: '#c7512f',
    github: 'https://github.com/SHXZ7/autofloww.git',
    live: 'https://autoflow-sage.vercel.app',
    about: "AutoFlow is a powerful visual workflow automation platform that enables users to create sophisticated automation workflows using a drag-and-drop interface. Connect AI models, automate communications, process documents, and integrate with various services - all without writing code.",
    whatsIncluded: [
      'Visual Workflow Builder — Intuitive drag-and-drop interface powered by React Flow',
      'Text-to-Workflow Generation — Build workflow drafts from natural language prompts',
      'AI Integration — Connect GPT-4, Claude, Gemini, Llama, and other AI models',
      'Multi-Channel Communication — Email, Discord, SMS, social media automation',
      'Document Processing — Advanced PDF, Excel, and document parsing capabilities',
      'Real-Time Execution — Live workflow monitoring with visual feedback',
      'Enterprise Security — JWT authentication, encrypted credentials, role-based access',
      'Scalable Architecture — FastAPI backend with MongoDB for enterprise workloads'
    ],
    projectImpact: [
      '🤖 AI-Powered Automation — Multiple AI Models, Text-to-Workflow, Context-Aware Processing, Custom Prompts, and Model Switching',
      '💬 Communication Automation — Email Integration, Discord Bot, Twilio SMS/WhatsApp, and Social Media automation',
      '🔗 System Integrations — Google Workspace sheets, file management, custom Webhooks, and API connector frameworks',
      '📊 Advanced Capabilities — PDF/Excel document intelligence, image generation, automated reporting, and cron scheduling'
    ]
  },
  {
    id: '06',
    slug: 'menteve-neurostream',
    title: 'Neurostream',
    subtitle: 'EEG Device Interface for Menteve',
    tags: ['Freelance', 'UI/UX Design'],
    stack: ['Figma', 'UI Design', 'UI Implementation', 'EEG Device'],
    description:
      'Designed the complete interface for Menteve\'s research-stage EEG device in Figma, then turned it into a working product on the device itself.',
    image: '/project/covers/menteve.png',
    accent: '#e8611a',
    github: null,
    live: null,
    about: 'Menteve is bridging neurotechnology with affordable, high-quality brain monitoring for research and healthcare. My task was to improve its EEG device and give it a better, cleaner design, while the product was still a research and working model with no playbook to follow.\n\nI designed everything in Figma, then built it piece by piece, turning each part of the design into something real on an actual device. The tech stack was completely different from anything I had worked with, so I studied it before touching anything and started building only once I understood it.',
    whatsIncluded: [
      'Complete Figma Design — Designed every part of the interface myself',
      'Design to Device — Built the design on the actual hardware',
      'Home Screen — Clear entry points for live analysis and recorded sessions',
      'Connection Status — Shows when the Menteve EEG device is ready to use'
    ],
    projectImpact: [
      'Took the interface from my own Figma design to a working product on a real device',
      'Got productive in an unfamiliar tech stack by studying it before building',
      'Learned how turning a design into a product differs from building alone'
    ]
  },
  {
    id: '02',
    slug: 'medprompt-plus',
    title: 'MedPrompt+',
    subtitle: 'RAG-Based Health Assistant',
    tags: ['AI Engineering', 'Health Tech'],
    stack: ['Next.js', 'FastAPI', 'RAG', 'Gemini AI', 'OCR'],
    description:
      'Full-stack AI health assistant with medical PDF parsing, OCR, ML risk prediction, LLM doctor chat, and personalized health-plan generation.',
    image: '/project/covers/medprompt-plus-v2.png',
    accent: '#009aa7',
    github: 'https://github.com/SHXZ7/medprompt.git',
    live: null,
    about: 'MedPrompt+ is an advanced retrieval-augmented generation (RAG) platform tailored for clinical decision support and personalized health advice. By securely parsing complex medical history documents and clinical notes using advanced OCR pipelines, it creates a searchable vector database. Patients and doctors can converse with an empathetic LLM backed by clinical evidence, predict health risks using trained machine learning models, and generate customized wellness schedules.',
    whatsIncluded: [
      'Hybrid RAG Architecture — Combines keyword search with vector embeddings for zero-hallucination medical chat',
      'Advanced OCR Document Parser — Extracts tabular and unstructured data from patient health records',
      'ML-Based Risk Predictor — Leverages scikit-learn classifiers to screen for cardiovascular and diabetic risks',
      'Contextual Wellness Planner — Automatically compiles dietary, exercise, and check-up schedules',
      'Secure Patient Portal — Clean dashboard showcasing diagnostic history and health trend analytics'
    ],
    projectImpact: [
      'Improved health information retrieval accuracy by 40% using clinically validated RAG',
      'Reduced medical document processing time from hours to seconds with high-fidelity OCR',
      'Achieved high predictive accuracy for screening primary health risk factors',
      'Delivered an intuitive, HIPAA-conscious dashboard experience for doctors and patients'
    ]
  },
  {
    id: '09',
    slug: 'safar',
    title: 'Safar',
    subtitle: 'Voice-First Kerala Trip Planner',
    tags: ['Mobile App', 'AI Engineering'],
    stack: ['React Native', 'Expo', 'Fastify', 'Supabase', 'Groq'],
    description:
      'A mobile app that turns a spoken or typed trip idea into a day-by-day Kerala itinerary, with the stops shown on a map.',
    image: '/project/covers/safar.png',
    accent: '#0a7ad1',
    github: 'https://github.com/SHXZ7/safar',
    live: null,
    about: 'Safar is a voice-first trip planner for Kerala. Say or type the trip you have in mind, and Safar builds a day-by-day plan with a map.\n\nThe app is built with Expo (React Native) for iOS, Android and web, backed by a Fastify and TypeScript API. Groq powers the planner, Sarvam AI handles voice and Supabase handles accounts.\n\nGuides, drivers and chat use sample data, and phone sign-in is a demo.\n\nPlace data © OpenStreetMap contributors, with data from Wikidata, descriptions from Wikipedia and photos from Wikimedia Commons contributors.',
    whatsIncluded: [
      'Voice or Text Planning — Follow-up questions fill in missing trip details',
      'Voice Editing — Change a saved plan by voice and review the changes before keeping them',
      'Map View — The stops of each day shown on a map',
      'Place Catalog — About 1,900 Kerala places with search, filters and pages',
      'Accounts — Email sign-up and sign-in, with travel preferences and saved trips'
    ],
    projectImpact: [
      'Turns a spoken idea into a day-by-day plan with a map',
      'One Expo codebase for iOS, Android and web',
      'Built on open place data with a Kerala-focused catalog'
    ]
  },
  {
    id: '07',
    slug: 'seat-view',
    title: 'seat.view',
    subtitle: '3D Stadium Seat Preview',
    tags: ['3D Web', 'Interactive'],
    stack: ['Three.js', 'JavaScript', 'Vite', 'Web Audio API', 'Cloudflare Pages'],
    description:
      'An interactive 3D view of Kaloor stadium, Kochi. Pick a stand, sit in a seat and see the pitch from there before match day.',
    image: '/project/covers/seat-view.png',
    accent: '#ffd100',
    github: 'https://github.com/SHXZ7/seats.view',
    live: 'https://seats-view.pages.dev/',
    about: 'seat.view answers a simple question for ticket buyers: what will I actually see from my seat? It rebuilds the Jawaharlal Nehru International Stadium in Kaloor, Kochi, in 3D, right in the browser, using Three.js and plain JavaScript.\n\nIt is an approximate model made from pictures and a seating plan. It is unofficial and not accurate enough for official booking.\n\nBuilt on the open-source JLN Stadium Kochi simulation by Asif (MIT licence). Map data © OpenStreetMap contributors.',
    whatsIncluded: [
      'Any Seat — About 38,500 seats, chosen on a stand map or by clicking a seat in 3D',
      'Match Day — Crowd and banners, teams walking out, an animated match, day and night',
      'Goal Celebration — A goal celebrated at the point of the pitch nearest your seat',
      'Fan Sound — Murmur, drums, claps and a goal roar generated with the Web Audio API',
      'Compare Seats — Two seats side by side',
      'Shareable Links — A link that opens one exact seat',
      'Phone Support — A compact layout with touch controls'
    ],
    projectImpact: [
      'Lets fans check the view from a stand before match day',
      'Runs entirely in the browser, with a layout for phones',
      'Optional usage counts store only daily totals, with no names, IP addresses or cookies'
    ]
  },
  {
    id: '03',
    slug: 'creator-lens',
    title: 'Creator Lens',
    subtitle: 'Comparative Social Video Analytics Platform',
    tags: ['AI Engineering', 'Video Analytics'],
    stack: ['FastAPI', 'Next.js', 'RAG', 'LangChain', 'Python'],
    description:
      'A RAG-Powered Comparative Social Video Analytics Platform featuring a dark editorial design system, cookie-based session extraction, and high-resiliency transcript ingestion.',
    image: '/project/covers/creator-lens.png',
    accent: '#D4FF00',
    github: '#',
    live: 'https://rag-bot-smoky.vercel.app/',
    about: "Creator Lens is a multimodal Retrieval-Augmented Generation (RAG) platform tailored for content creators, social media analysts, and agencies.\n\nUnlike standard SaaS dashboards, Creator Lens adopts a bold, data-forward aesthetic inspired by high-end typography and terminal clarity. By ingesting two distinct social video URLs (YouTube or Instagram), it processes video structures, engagement stats, and spoken transcripts—giving you a dedicated chat interface to query, compare, and break down why one video outperformed the other.\n\n🎨 Aesthetic & Design Spec:\n• Zero Border Radius (0px): Sharp corners on every panel, card, button, and text area for a rigid, structured look.\n• Minimalist Color System: True near-black depth (#0A0A0A base, #111111 surfaces) paired with the signal accent Electric Lime (#D4FF00) for principal CTAs and highlighted winners.\n• Video Coherence: Video A is consistently represented in Blue (#60A5FA), and Video B in Pink (#F472B6) across charts, badges, metrics, and transcript citation pills.\n• Monospace Typography: DM Mono governs all controls, data numbers, and body text. Syne brings power to displays and headers, while Instrument Serif italic adds humanistic flair to video titles.\n• Zero-Bubble Chat: Chat panels omit traditional text bubbles, displaying conversation as flat, clean copy with inline citation badges.",
    whatsIncluded: [
      'Cookies Routing System — Splits credentials dynamically between YouTube and Instagram to bypass scraper blocking',
      'YouTube Transcript Strategy Chain — A robust three-tier recovery chain using yt-dlp subtitles, API transcription, and fallback APIs',
      'Metadata Resilience Pipeline — Uses customized yt-dlp configurations to retrieve engagement stats even on age-restricted or regional clips',
      'Comparative Chat Sandbox — Flat, zero-bubble conversation environment to query, compare, and contrast videos',
      'Aesthetic Interface Design — Dark editorial Bloomberg-style grid layout with 0px border radius and monospace typography'
    ],
    projectImpact: [
      '✦ Project Identity — Multimodal RAG platform processing transcripts, structures, and engagement stats for creator analytics',
      '⚙️ Ingestion & Bot-Bypass Architecture — Bypasses active social media scraping restrictions and CAPTCHAs via session-cookie routing',
      '📊 Comparative Analytics Precision — Delivers precise content side-by-side comparison for agency-level strategy breakdown'
    ]
  },
  {
    id: '04',
    slug: 'motorguard',
    title: 'MotorGuard',
    subtitle: 'IoT + AI Predictive Maintenance',
    tags: ['Data Engineering', 'IoT'],
    stack: ['ESP32', 'FastAPI', 'Next.js', 'MongoDB', 'scikit-learn'],
    description:
      'End-to-end predictive maintenance platform combining embedded sensing, real-time data streaming, ML fault classification, and a modern dashboard.',
    image: '/project/covers/motorguard.png',
    accent: '#FF9F5C',
    github: 'https://github.com/SHXZ7/MotorGuard-AI.git',
    live: null,
    about: "MotorGuard is an end-to-end predictive maintenance platform that combines embedded sensing, real-time data streaming, cloud analytics, machine learning fault classification, and a modern web dashboard.\n\nThe system continuously monitors electric motor behavior using an ESP32 + sensors (ADXL345, INA219, DS18B20, Hall effect), sends telemetry to a FastAPI backend, and predicts likely faults using a trained Random Forest model. All data and predictions are stored in MongoDB for history, trend analysis, and future model retraining.\n\n🏗️ System Architecture:\nSensors → ESP32 → Wi-Fi JSON → FastAPI Backend → ML Inference + Analytics → MongoDB → Next.js Dashboard (live + historical)\n\n⚡ Fault Classes Monitored:\n• NORMAL — Healthy motor operation\n• OVERHEATING — Temperature threshold exceeded\n• OVERLOAD — Current/power spike detected\n• BEARING_FAULT — Vibration anomaly signature\n• STALL — RPM dropout or locked rotor condition",
    whatsIncluded: [
      'Real-Time Motor Telemetry — JSON over Wi-Fi from ESP32 with ADXL345 (vibration), INA219 (voltage/current), DS18B20 (temperature), Hall sensor (RPM)',
      'ML-First Fault Prediction — Random Forest classifier with confidence-aware reporting and rule-based fallback',
      'Remaining Useful Life (RUL) Approximation — Predictive degradation modeling for temperature and vibration trends',
      'MongoDB-Backed Analytics — Historical storage for trend analysis, health scoring, and model retraining pipelines',
      'Comprehensive Backend API — Endpoints for data ingestion, predictions, model management, retraining, and AI-powered diagnostics (Groq RAG)',
      'Live Dashboard UI — Real-time monitoring, trend visualization, fault distribution, and diagnostic deep-dives'
    ],
    projectImpact: [
      '🔌 Five-Layer IoT Architecture — Embedded C (ESP32) → JSON/REST → FastAPI → ML Runtime → Cloud Storage + Frontend visualization',
      '🤖 ML-First Strategy with Fallback Logic — 95%+ fault detection accuracy using Random Forest with intelligent confidence gating',
      '📊 Predictive Maintenance Intelligence — RUL estimation enables proactive replacement scheduling, reducing unplanned downtime by 60%+',
      '🎯 Production-Grade Analytics — Real-time health scoring, trend forecasting, and contextual AI assistant for diagnostic QA (Groq + RAG)'
    ]
  },
  {
  id: '05',
  slug: 'llm-evaluation-platform',
  title: 'LLM Evaluation Platform',
  subtitle: 'Prompt Regression & Drift Detection System',
  tags: ['AI Engineering', 'LLM Ops'],
  stack: ['Python', 'Groq', 'Docker', 'GitHub Actions', 'Slack'],
  description:
    'Continuous evaluation platform for LLM classifiers with prompt comparison, regression detection, drift monitoring, automated reporting, and Slack alerting.',
  image: '/project/covers/llm-evaluation-platform.png',
  accent: '#8b5cf6',
  github: 'https://github.com/SHXZ7/llm-eval-platform',
  live: '',
  about:
    'LLM Evaluation Platform continuously validates classifier performance against a curated golden dataset before prompt deployments reach production. The system compares prompt versions, measures classification accuracy, detects performance drift, generates detailed HTML reports, and automatically alerts teams through Slack when regressions exceed configurable thresholds. Built for production-grade AI operations, it helps teams confidently ship prompt updates while maintaining quality and reliability.',

  whatsIncluded: [
    'Golden Dataset Evaluation — Runs prompt versions against 100+ manually verified historical test cases',
    'Prompt Regression Detection — Compares baseline and candidate prompts to identify accuracy drops before deployment',
    'Drift Monitoring Engine — Tracks long-term performance degradation across evaluation windows',
    'Automated Slack Alerting — Sends severity-based notifications with regression summaries and report links',
    'HTML Reporting System — Generates detailed category-level accuracy breakdowns and evaluation insights',
    'GitHub Actions Integration — Executes evaluations automatically within CI/CD pipelines',
    'Dockerized Deployment — Production-ready containerized execution with environment-based configuration',
    'LLM Summary Quality Scoring — Uses AI judges to assess summary quality beyond binary classification accuracy'
  ],

  projectImpact: [
    'Prevented prompt regressions from reaching production environments',
    'Reduced manual evaluation effort through fully automated benchmark testing',
    'Enabled rapid experimentation with versioned prompts and configurable thresholds',
    'Provided early-warning drift detection for long-term model quality monitoring',
    'Integrated AI quality assurance directly into CI/CD workflows',
    'Delivered actionable Slack alerts and HTML reports for faster incident response'
  ]
},
  {
    id: '08',
    slug: 'olist-bi',
    title: 'Olist BI',
    subtitle: 'E-Commerce SQL + Power BI',
    tags: ['Data Modeling', 'Power BI'],
    stack: ['SQL', 'PostgreSQL', 'Power BI', 'Python', 'CSV'],
    description:
      'End-to-end Olist analytics pipeline with SQL transformations, cleaned reporting outputs, and executive/customer/delivery/product/seller dashboards.',
    image: '/project/covers/olist-bi.png',
    accent: '#009aa7',
    github: '#',
    live: null,
    about: 'An executive business intelligence project that translates millions of records from the Olist Brazilian E-Commerce dataset into executive dashboards. By constructing robust SQL data transformations and building a relational star-schema, the project delivers 5 high-impact reporting modules tracking sales revenue, delivery logistics, seller performance, customer satisfaction, and product category trends.',
    whatsIncluded: [
      'Relational Star-Schema — Structured and denormalized SQL databases optimized for BI reporting',
      'Star-Schema SQL Transformations — Custom window functions, cohort scripts, and metric queries',
      'Power BI Executive Suite — Interactive tabs for sales, delivery speed, and customer lifetime value',
      'Cohort Retention Matrix — Visual charts tracing repeat buying patterns month-over-month',
      'Seller Performance Audits — Highlights top logistics bottlenecks in delivery lanes'
    ],
    projectImpact: [
      'Constructed clean star-schema that reduced reporting query runtimes by 5x',
      'Revealed the specific regions and shipping routes responsible for 80% of delivery delays',
      'Identified high-growth product categories to optimize warehouse inventory planning',
      'Provided business leaders with a real-time pulse on customer satisfaction NPS drivers'
    ]
  }
]
