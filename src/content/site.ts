import { SiteSchema, type SiteConfig } from '@/lib/schemas';

const rawSite: SiteConfig = {
  title: 'Gaurav Kumar — Software Engineer | THE SYSTEM',
  shortTitle: 'GAURAV — SYSTEM',
  description:
    'Interactive 3D developer portfolio of Gaurav Kumar, B.Tech CSE undergraduate at Narula Institute of Technology building backend systems, automated data pipelines, and ML-powered web apps.',
  keywords: [
    'Gaurav Kumar',
    'Software Engineer',
    'SDE',
    'Python',
    'Django',
    'Three.js',
    'Portfolio',
    'Narula Institute of Technology',
    'Kolkata',
  ],
  canonicalFallback: 'https://gaurav-kumar-portfolio.vercel.app',
  copyrightHolder: 'Gaurav Kumar',
  chapters: [
    {
      id: 'boot',
      index: '00',
      label: 'Boot',
      space: 'Void Ignition',
      range: [0.0, 0.04],
      anchor: 0.0,
    },
    {
      id: 'core',
      index: '01',
      label: 'Core',
      space: 'Lattice Monolith',
      range: [0.04, 0.19],
      anchor: 0.08,
    },
    {
      id: 'about',
      index: '02',
      label: 'About',
      space: 'Observation Chamber',
      range: [0.19, 0.37],
      anchor: 0.28,
    },
    {
      id: 'skills',
      index: '03',
      label: 'Skills',
      space: 'Orbital Shells',
      range: [0.37, 0.56],
      anchor: 0.46,
    },
    {
      id: 'projects',
      index: '04',
      label: 'Projects',
      space: 'The Hangar',
      range: [0.56, 0.76],
      anchor: 0.66,
    },
    {
      id: 'journey',
      index: '05',
      label: 'Journey',
      space: 'Waypoint Corridor',
      range: [0.76, 0.9],
      anchor: 0.83,
    },
    {
      id: 'contact',
      index: '06',
      label: 'Contact',
      space: 'Signal Array',
      range: [0.9, 1.0],
      anchor: 0.97,
    },
  ],
};

export const siteConfig: SiteConfig = SiteSchema.parse(rawSite);
