import { ProjectSchema, type Project } from '@/lib/schemas';

const REPOS_FALLBACK = 'https://github.com/gauravkr-void?tab=repositories';

const rawProjects: Project[] = [
  {
    slug: 'naive',
    title: 'NAIVE',
    subtitle: 'Supply Chain Analysis & Predictive Intelligence Platform',
    summary:
      'Dual-mode BI and ML web app analyzing 180,519 historical supply chain records with an automated 6-layer data pipeline and LightGBM late-delivery prediction.',
    role: 'Developer & Data Pipeline Architect',
    year: '2026',
    stack: [
      'Python',
      'Streamlit',
      'Pandas',
      'NumPy',
      'Plotly',
      'PyArrow',
      'OpenPyXL',
      'LightGBM',
      'Scikit-learn',
      'Joblib',
      'Power BI',
    ],
    problem:
      'Raw operational supply chain exports arrive with inconsistent encodings, duplicate entries, mismatched headers, and PII columns — delaying executive visibility into SLA breaches and profit erosion.',
    approach:
      'Engineered an automated 6-layer ingestion and transformation pipeline supporting CSV, Excel, and Parquet uploads, paired with RFM segmentation, Pareto ABC analysis, LightGBM probability inference, and a 3-page Power BI companion report.',
    features: [
      'Analyzes 180,519 historical supply chain records across revenue, net profit, on-time delivery, and logistics SLA metrics.',
      '6-layer automated pipeline: encoding repair, fuzzy column mapping, PII removal, deduplication, and KPI feature engineering.',
      'RFM customer segmentation, Pareto ABC product classification, margin/discount-erosion and payment-fraud checks, and CSV export.',
      'LightGBM + Scikit-learn classification pipeline with a What-If Simulator to estimate late-delivery risk probabilities.',
    ],
    challenges:
      'Ensuring deterministic column mapping and safe PII stripping across arbitrary user-uploaded schemas without breaking downstream feature engineering or LightGBM inference columns.',
    architectureNodes: [
      'CSV / XLSX / Parquet',
      'Encoding & Schema Map',
      'PII Strip & Dedupe',
      'RFM / ABC KPI Engine',
      'LightGBM Inference',
    ],
    links: {
      // [NAIVE_GITHUB_URL] — replace fallback with exact repository URL
      github: REPOS_FALLBACK,
      // [NAIVE_LIVE_DEMO_URL] — add deployed Streamlit Cloud URL when ready
    },
    visual: 'slabs',
  },
  {
    slug: 'educonnect',
    title: 'EduConnect',
    subtitle: 'Multi-Role Academic Management & Risk Analytics Portal',
    summary:
      'Three-role Django 5 platform (Admin, Teacher, Student) featuring conflict-checked weekly timetables, expiring QR attendance sessions, Random Forest risk prediction, and 20 automated unit tests.',
    role: 'Backend & Full-Stack Developer',
    year: '2026',
    stack: [
      'Python',
      'Django 5',
      'SQLite',
      'Scikit-learn',
      'Pandas',
      'Joblib',
      'QRCode',
      'HTML5',
      'CSS3',
    ],
    problem:
      'Academic institutions struggle to coordinate role-specific workflows, prevent teacher/room timetable clashes, verify attendance reliably, and surface at-risk students before final exams.',
    approach:
      'Architected a custom email-authenticated 3-role RBAC system in Django 5 with relational constraints, conflict detection algorithms, expiring dynamic QR sessions, an integrated Random Forest risk predictor, and an automated unit test suite.',
    features: [
      '3-role RBAC architecture (Admin, Teacher, Student) with custom email auth, password reset, lifecycle controls, notices, and audit logging.',
      'Teacher-to-class mapping and conflict-checked weekly timetables detecting teacher, class, and room clashes.',
      'Dynamic QR attendance sessions with server-side expiry validation.',
      'Scikit-learn Random Forest risk predictor using live attendance trends, absence streaks, and assessment scores, plus a Wikipedia/OpenAI academic chatbot and 20 automated unit tests.',
    ],
    challenges:
      'Designing timetable clash detection across overlapping constraints while keeping authorization boundaries strictly enforced between Admin, Teacher, and Student views.',
    architectureNodes: [
      'Email Auth & RBAC',
      'Timetable Clash Engine',
      'Expiring QR Validator',
      'Random Forest Model',
      '20 Unit Tests',
    ],
    links: {
      // [EDUCONNECT_GITHUB_URL] — replace fallback with exact repository URL
      github: REPOS_FALLBACK,
    },
    visual: 'tree',
  },
  {
    slug: 'gateway-template',
    title: 'PROJECT SLOT 03',
    subtitle: '[PLACEHOLDER] — Replace with your next shipped project',
    summary:
      'Reserved hangar slot for a third systems or backend engineering project. Clearly marked as a placeholder — no fabricated metrics or claims.',
    role: '[PLACEHOLDER]',
    year: '2027',
    stack: ['[PLACEHOLDER]', 'System Design', 'REST API'],
    problem:
      '[PLACEHOLDER] Describe the real technical problem this third project solves in src/content/projects.ts.',
    approach:
      '[PLACEHOLDER] Outline your architecture, key trade-offs, and implementation steps once the project is ready.',
    features: [
      '[PLACEHOLDER] Add real feature 1 in src/content/projects.ts.',
      '[PLACEHOLDER] Add real feature 2 in src/content/projects.ts.',
      '[PLACEHOLDER] Set placeholder: false once verified.',
    ],
    challenges:
      '[PLACEHOLDER] Document the engineering bottleneck you solved and what you learned.',
    architectureNodes: [
      'Client Request',
      'Auth & Rate Limit',
      'Service Router',
      'Persistence',
    ],
    links: {},
    visual: 'gateway',
    placeholder: true,
  },
];

export const projects: Project[] = rawProjects.map((project) =>
  ProjectSchema.parse(project)
);

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
