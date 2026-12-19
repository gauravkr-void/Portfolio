import { profile } from '../src/content/profile';
import { skills } from '../src/content/skills';
import { projects } from '../src/content/projects';
import { timeline } from '../src/content/timeline';
import { socials } from '../src/content/socials';
import { siteConfig } from '../src/content/site';

// Importing all modules triggers Zod `.parse()` validation at build/script time.
const placeholders = [
  ...skills.filter((s) => s.placeholder).map((s) => `skill:${s.id}`),
  ...projects.filter((p) => p.placeholder).map((p) => `project:${p.slug}`),
  ...timeline.filter((t) => t.placeholder).map((t) => `timeline:${t.id}`),
  ...socials.filter((s) => s.placeholder).map((s) => `social:${s.id}`),
];

console.info('Content validation passed:');
console.info(`- Profile: ${profile.fullName}`);
console.info(`- Skills: ${skills.length}`);
console.info(`- Projects: ${projects.length}`);
console.info(`- Timeline: ${timeline.length}`);
console.info(`- Socials: ${socials.length}`);
console.info(`- Chapters: ${siteConfig.chapters.length}`);
console.info(`- Placeholders flagged: ${placeholders.length ? placeholders.join(', ') : 'none'}`);
