// Shared by the visit counter in the browser and the stats API

// Home page sections whose arrival is counted, in page order
export const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'expertise', label: 'Services' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
]

// One-off actions: counted as `event:<name>`
export const ACTIONS = {
  cv: 'CV downloads',
  chat: 'Chat messages',
  email: 'Email link clicks',
  phone: 'Phone link clicks',
  github: 'GitHub profile clicks',
  linkedin: 'LinkedIn clicks',
}

// Per-project actions: counted as `<name>:<slug>`
export const PROJECT_ACTIONS = ['open', 'demo', 'code']

export const DEVICES = ['phone', 'tablet', 'desktop']
