import { ProfileSchema, type Profile } from '@/lib/schemas';

const rawProfile = {
  firstName: 'GAURAV',
  fullName: 'Gaurav Kumar',
  monogram: 'GK',
  heroLines: ['SOFTWARE ENGINEER', 'BUILDING SYSTEMS FOR THE FUTURE'] as [string, string],
  aboutHeading: 'UNDERSTANDING SYSTEMS FROM FIRST PRINCIPLES.',
  aboutParagraphs: [
    'I am a 3rd-year (6th semester) B.Tech Computer Science and Engineering student at Narula Institute of Technology, Kolkata, graduating in 2028. I focus on backend engineering, Python and Django architecture, automated data pipelines, and applied machine learning.',
    'My work is grounded in core CS fundamentals — data structures and algorithms, object-oriented programming, and database management systems. I care about clear boundaries between layers, readable code, and tests that catch regressions early.',
    'I prefer building working systems end to end: from ingestion and relational modelling through API contracts and user-facing interfaces. I am looking for SDE internships and engineering roles where I can learn from strong teams and ship reliable software.',
  ],
  photoPath: '/profile.jpg',
  location: 'Kolkata, West Bengal, India',
  timezone: 'Asia/Kolkata',
  email: 'raj852834@gmail.com',
  resumePath: '/resume.pdf',
  specs: [
    { label: 'ROLE', value: 'SDE Candidate / B.Tech CSE' },
    { label: 'EDUCATION', value: '6th Sem · CGPA 8.1 / 10.0' },
    { label: 'INSTITUTION', value: 'Narula Institute of Technology' },
    { label: 'GRADUATION', value: '2024 – 2028 (Expected)' },
    { label: 'FOCUS', value: 'Backend · Data Pipelines · ML Apps' },
    { label: 'BASE', value: 'Kolkata, IN (IST)' },
  ],
  layerDefinitions: [
    {
      id: 'client' as const,
      label: 'CLIENT',
      definition:
        'Accessible semantic interfaces, responsive layouts, and predictable state contracts.',
    },
    {
      id: 'api' as const,
      label: 'API',
      definition:
        'Strict schema validation, RESTful endpoints, RBAC authentication, and clear error semantics.',
    },
    {
      id: 'services' as const,
      label: 'SERVICES',
      definition:
        'Core business logic, conflict-checked scheduling, 6-layer ETL pipelines, and ML inference.',
    },
    {
      id: 'data' as const,
      label: 'DATA',
      definition:
        'Normalized relational schemas (MySQL, SQLite), Parquet/CSV ingestion, and audit trails.',
    },
  ],
  contactHeadline: "LET'S BUILD SOMETHING.",
  contactSubtext:
    'Open to SDE internships, software engineering roles, and focused technical collaborations.',
};

export const profile: Profile = ProfileSchema.parse(rawProfile);
