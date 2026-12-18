// Job listings shown on the site.
// To publish a new job, add an object to this list, commit and push.
// The pipeline builds, tests and deploys it for you.

export const CATEGORIES = ['All', 'Engineering', 'Customer Support', 'Marketing', 'Healthcare', 'Design']

export const jobs = [
  {
    id: 1,
    title: 'Cloud Support Engineer',
    company: 'Nimbus Labs',
    category: 'Engineering',
    location: 'Remote, Africa',
    type: 'Full-time',
    salary: '$1,800 – $2,500 / month',
    posted: '2026-12-16',
    eligibility: 'Open to all African countries',
  },
  {
    id: 2,
    title: 'Customer Success Associate',
    company: 'Brightdesk',
    category: 'Customer Support',
    location: 'Remote, Worldwide',
    type: 'Full-time',
    salary: '$900 – $1,200 / month',
    posted: '2026-12-15',
    eligibility: 'Open to Nigeria, Ghana, Kenya',
  },
  {
    id: 3,
    title: 'Social Media Manager',
    company: 'Lumen Media',
    category: 'Marketing',
    location: 'Remote, EMEA',
    type: 'Contract',
    salary: '$1,000 / month',
    posted: '2026-12-14',
    eligibility: 'Open to all African countries',
  },
  {
    id: 4,
    title: 'Medical Virtual Assistant',
    company: 'CarePoint Clinics',
    category: 'Healthcare',
    location: 'Remote, US hours',
    type: 'Part-time',
    salary: '$8 – $10 / hour',
    posted: '2026-12-14',
    eligibility: 'Open to English-speaking Africa',
  },
  {
    id: 5,
    title: 'Junior Product Designer',
    company: 'Kora Studio',
    category: 'Design',
    location: 'Remote, Africa',
    type: 'Full-time',
    salary: '$1,200 – $1,600 / month',
    posted: '2026-12-13',
    eligibility: 'Open to all African countries',
  },
  {
    id: 6,
    title: 'DevOps Engineer (AWS)',
    company: 'Stackfield',
    category: 'Engineering',
    location: 'Remote, Worldwide',
    type: 'Full-time',
    salary: '$2,500 – $3,500 / month',
    posted: '2026-12-12',
    eligibility: 'Open to all African countries',
  },
]
