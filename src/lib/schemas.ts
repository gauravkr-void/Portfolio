import { z } from 'zod';

export const SkillCategorySchema = z.enum([
  'languages',
  'backend',
  'fundamentals',
  'cloud',
]);

export const SkillLevelSchema = z.enum(['learning', 'comfortable', 'strong']);

export const SkillSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: SkillCategorySchema,
  level: SkillLevelSchema,
  note: z.string().optional(),
  relatedProjects: z.array(z.string()).default([]),
  placeholder: z.boolean().optional(),
});

export const ProjectVisualSchema = z.enum(['gateway', 'tree', 'slabs', 'custom']);

export const ProjectSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, 'Project slug must be lowercase alphanumeric with hyphens'),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  summary: z.string().min(1),
  role: z.string().min(1),
  year: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  problem: z.string().min(1),
  approach: z.string().min(1),
  features: z.array(z.string().min(1)).min(1),
  challenges: z.string().min(1),
  architectureNodes: z.array(z.string().min(1)).min(2).max(6),
  links: z.object({
    github: z.string().url().optional(),
    demo: z.string().url().optional(),
  }),
  visual: ProjectVisualSchema,
  placeholder: z.boolean().optional(),
});

export const TimelineKindSchema = z.enum([
  'education',
  'milestone',
  'experience',
  'future',
]);

export const TimelineEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().min(1),
  title: z.string().min(1),
  org: z.string().optional(),
  detail: z.string().optional(),
  tags: z.array(z.string()).default([]),
  kind: TimelineKindSchema,
  placeholder: z.boolean().optional(),
});

export const FactSpecSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

export const ProfileSchema = z.object({
  firstName: z.string().min(1),
  fullName: z.string().min(1),
  monogram: z.string().min(1).max(3),
  heroLines: z.tuple([z.string().min(1), z.string().min(1)]),
  aboutHeading: z.string().min(1),
  aboutParagraphs: z.array(z.string().min(1)).min(2),
  photoPath: z.string().optional(),
  location: z.string().min(1),
  timezone: z.string().min(1),
  email: z.string().email(),
  resumePath: z.string().min(1),
  specs: z.array(FactSpecSchema).min(4),
  layerDefinitions: z.array(
    z.object({
      id: z.enum(['client', 'api', 'services', 'data']),
      label: z.string().min(1),
      definition: z.string().min(1),
    })
  ).length(4),
  contactHeadline: z.string().min(1),
  contactSubtext: z.string().min(1),
});

export const SocialSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  href: z.string().min(1),
  external: z.boolean().default(true),
  placeholder: z.boolean().optional(),
});

export const SiteSchema = z.object({
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  description: z.string().min(1),
  keywords: z.array(z.string().min(1)),
  canonicalFallback: z.string().url(),
  copyrightHolder: z.string().min(1),
  chapters: z
    .array(
      z.object({
        id: z.enum(['boot', 'core', 'about', 'skills', 'projects', 'journey', 'contact']),
        index: z.string().min(2).max(2),
        label: z.string().min(1),
        space: z.string().min(1),
        range: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
        anchor: z.number().min(0).max(1),
      })
    )
    .length(7),
});

export const ContactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter at least 2 characters for your name.')
    .max(80, 'Name must be 80 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(120, 'Email must be 120 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please include a short message (at least 10 characters).')
    .max(2000, 'Message must be 2000 characters or fewer.'),
  website: z.string().max(0, 'Bot submission rejected.').optional().default(''),
});

export type SkillCategory = z.infer<typeof SkillCategorySchema>;
export type SkillLevel = z.infer<typeof SkillLevelSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type TimelineEntry = z.infer<typeof TimelineEntrySchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Social = z.infer<typeof SocialSchema>;
export type SiteConfig = z.infer<typeof SiteSchema>;
export type ContactFormInput = z.infer<typeof ContactFormSchema>;
export type ChapterId = SiteConfig['chapters'][number]['id'];
