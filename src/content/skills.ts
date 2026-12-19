import { SkillSchema, type Skill, type SkillCategory } from '@/lib/schemas';

export const SKILL_CATEGORIES: {
  id: SkillCategory;
  label: string;
  radius: number;
  inclination: number;
  description: string;
}[] = [
  {
    id: 'languages',
    label: 'Languages',
    radius: 3.1,
    inclination: 0.22,
    description: 'Core programming and query languages used across coursework and shipped projects.',
  },
  {
    id: 'backend',
    label: 'Backend & Web',
    radius: 4.5,
    inclination: -0.34,
    description: 'Server-side frameworks, APIs, and interactive web delivery tools.',
  },
  {
    id: 'fundamentals',
    label: 'CS & ML',
    radius: 5.9,
    inclination: 0.45,
    description: 'Computer science foundations and applied predictive modelling libraries.',
  },
  {
    id: 'cloud',
    label: 'Data & Tools',
    radius: 7.2,
    inclination: -0.18,
    description: 'Relational databases, analytical pipelines, version control, and deployment tooling.',
  },
];

const rawSkills: Skill[] = [
  // Languages
  {
    id: 'python',
    name: 'Python',
    category: 'languages',
    level: 'strong',
    note: 'Primary language for Django backends, automated data pipelines, and ML systems.',
    relatedProjects: ['naive', 'educonnect'],
  },
  {
    id: 'java',
    name: 'Java',
    category: 'languages',
    level: 'comfortable',
    note: 'Used for object-oriented design and data structures coursework.',
    relatedProjects: [],
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'languages',
    level: 'comfortable',
    note: 'Relational schema design, joins, aggregations, and query tuning.',
    relatedProjects: ['educonnect'],
  },
  {
    id: 'c',
    name: 'C',
    category: 'languages',
    level: 'comfortable',
    note: 'Low-level programming foundation and algorithmic problem solving.',
    relatedProjects: [],
  },

  // Backend & Web
  {
    id: 'django',
    name: 'Django 5',
    category: 'backend',
    level: 'strong',
    note: 'Built multi-role RBAC portal with custom auth, lifecycle controls, and 20 unit tests.',
    relatedProjects: ['educonnect'],
  },
  {
    id: 'rest',
    name: 'REST APIs',
    category: 'backend',
    level: 'comfortable',
    note: 'Designing structured JSON endpoints, validation layers, and status handling.',
    relatedProjects: ['educonnect'],
  },
  {
    id: 'streamlit',
    name: 'Streamlit',
    category: 'backend',
    level: 'strong',
    note: 'Deployed NAIVE dual-mode BI & ML platform to Streamlit Community Cloud.',
    relatedProjects: ['naive'],
  },
  {
    id: 'html-css',
    name: 'HTML5 / CSS3',
    category: 'backend',
    level: 'comfortable',
    note: 'Semantic document markup, accessible layouts, and responsive styling.',
    relatedProjects: ['educonnect'],
  },

  // CS Fundamentals & ML
  {
    id: 'dsa',
    name: 'DSA',
    category: 'fundamentals',
    level: 'comfortable',
    note: 'Trees, graphs, hashing, sorting, and complexity analysis in coursework and practice.',
    relatedProjects: [],
  },
  {
    id: 'oop',
    name: 'OOP',
    category: 'fundamentals',
    level: 'strong',
    note: 'Clean encapsulation, composition, and modular domain modelling.',
    relatedProjects: ['educonnect'],
  },
  {
    id: 'dbms',
    name: 'DBMS',
    category: 'fundamentals',
    level: 'comfortable',
    note: 'Normalization, ACID properties, indexing fundamentals, and schema constraints.',
    relatedProjects: ['educonnect'],
  },
  {
    id: 'scikit-learn',
    name: 'Scikit-learn',
    category: 'fundamentals',
    level: 'comfortable',
    note: 'Random Forest student risk predictor and preprocessing pipelines.',
    relatedProjects: ['educonnect', 'naive'],
  },
  {
    id: 'lightgbm',
    name: 'LightGBM',
    category: 'fundamentals',
    level: 'comfortable',
    note: 'Late-delivery probability classification pipeline with What-If simulation.',
    relatedProjects: ['naive'],
  },
  {
    id: 'genai',
    name: 'GenAI / Prompts',
    category: 'fundamentals',
    level: 'learning',
    note: '30-hour BCT hands-on training in LLM and AI framework integration.',
    relatedProjects: ['educonnect'],
  },

  // Data, Databases & Tools
  {
    id: 'pandas-numpy',
    name: 'Pandas / NumPy',
    category: 'cloud',
    level: 'strong',
    note: 'Core engine for the 6-layer ingestion, cleaning, and KPI feature pipeline.',
    relatedProjects: ['naive', 'educonnect'],
  },
  {
    id: 'power-bi',
    name: 'Power BI',
    category: 'cloud',
    level: 'comfortable',
    note: 'Executive KPI dashboards at Cronus Consultant and 3-page NAIVE companion report.',
    relatedProjects: ['naive'],
  },
  {
    id: 'parquet-plotly',
    name: 'Plotly / PyArrow',
    category: 'cloud',
    level: 'comfortable',
    note: 'Interactive analytical charts and multi-format CSV / Excel / Parquet IO.',
    relatedProjects: ['naive'],
  },
  {
    id: 'mysql-sqlite',
    name: 'MySQL / SQLite',
    category: 'cloud',
    level: 'comfortable',
    note: 'Relational storage for academic management, audit logs, and analytics datasets.',
    relatedProjects: ['educonnect'],
  },
  {
    id: 'git-github',
    name: 'Git / GitHub',
    category: 'cloud',
    level: 'comfortable',
    note: 'Branching workflows, repository management, and automated deployment hooks.',
    relatedProjects: ['naive', 'educonnect'],
  },
  {
    id: 'streamlit-cloud',
    name: 'Streamlit Cloud',
    category: 'cloud',
    level: 'comfortable',
    note: 'Cloud deployment and runtime maintenance of interactive Python data apps.',
    relatedProjects: ['naive'],
  },
];

export const skills: Skill[] = rawSkills.map((item) => SkillSchema.parse(item));
