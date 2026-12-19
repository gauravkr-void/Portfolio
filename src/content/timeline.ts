import { TimelineEntrySchema, type TimelineEntry } from '@/lib/schemas';

const rawTimeline: TimelineEntry[] = [
  // Education entries (shown in the left Education column)
  {
    id: 'nit-btech',
    date: '2024 – 2028 (EXPECTED)',
    title: 'B.Tech in Computer Science & Engineering',
    org: 'Narula Institute of Technology, Kolkata',
    detail:
      'Currently in 6th Semester (3rd Year). Focused on DSA, OOP, DBMS, backend architecture, data pipelines, and applied machine learning. Current CGPA: 8.1 / 10.0.',
    tags: ['CGPA: 8.1 / 10.0'],
    kind: 'education',
  },
  {
    id: 'paramount-secondary',
    date: 'SECONDARY HIGH SCHOOL',
    title: 'Paramount Academy',
    org: 'Secondary High School',
    detail: 'Completed Secondary High School with 75%.',
    tags: ['75%'],
    kind: 'education',
  },
  {
    id: 'sant-pathik-high',
    date: 'HIGH SCHOOLING',
    title: 'Sant Pathik Vidyalaya',
    org: 'High Schooling',
    detail: 'Completed High Schooling with 81%.',
    tags: ['81%'],
    kind: 'education',
  },

  // Experience & Certifications (shown in the right Certifications & Experience column)
  {
    id: 'cronus-intern',
    date: 'SEP 2026 – PRESENT',
    title: 'Data Analytics Intern',
    org: 'Cronus Consultant',
    detail:
      'Processed and analyzed structured business datasets to uncover operational trends and KPI insights using Python and Microsoft Power BI. Translated business requirements into actionable dashboards and reports.',
    tags: ['Python', 'Power BI', 'Experience'],
    kind: 'experience',
  },
  {
    id: 'prasarnet-analytics',
    date: 'JUL 2026 – NOV 2026',
    title: 'Data Analytics Using Python & Power BI',
    org: 'Prasarnet',
    detail:
      'Built NAIVE, an interactive BI and ML web app for supply chain KPIs and late-delivery risk prediction.',
    tags: ['Certification', 'Capstone'],
    kind: 'milestone',
  },
  {
    id: 'cadpoint-django',
    date: 'TRAINING',
    title: 'Python Programming & Django',
    org: 'CADPOINT / BCT Program',
    detail:
      'Intensive training in Python and Django MVC backend architecture.',
    tags: ['Certification', 'Backend'],
    kind: 'milestone',
  },
  {
    id: 'euphoria-genai',
    date: '30 HOURS HANDS-ON',
    title: 'Generative AI',
    org: 'Euphoria GenX / BCT Program',
    detail:
      'Completed 30 hours of hands-on LLM and AI framework integration training.',
    tags: ['Certification', 'AI / LLM'],
    kind: 'milestone',
  },

  // Honest future waypoint kept for schema & chapter roadmap continuity
  {
    id: 'graduation-future',
    date: '2028 (EXPECTED)',
    title: 'B.Tech Graduation & Full-Time SDE Role',
    org: 'Next Milestone',
    detail:
      'Targeting Software Development Engineer roles and backend/data-systems engineering teams.',
    tags: ['Future'],
    kind: 'future',
  },
];

export const timeline: TimelineEntry[] = rawTimeline.map((entry) =>
  TimelineEntrySchema.parse(entry)
);
