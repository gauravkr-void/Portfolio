import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProjectBySlug, projects } from '@/content/projects';
import { CaseStudyContent } from '@/components/ui/CaseStudy';

interface ProjectPageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: ProjectPageProps): Metadata {
  const project = getProjectBySlug(params.slug);
  if (!project) {
    return { title: 'Project Not Found' };
  }

  return {
    title: `${project.title} — Case Study`,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} — ${project.subtitle}`,
      description: project.summary,
      type: 'article',
    },
  };
}

export default function ProjectDetailPage({ params }: ProjectPageProps) {
  const project = getProjectBySlug(params.slug);
  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-[100svh] bg-void px-4 py-16 text-silver-100 sm:px-8">
      <main className="mx-auto max-w-4xl border border-metal-700 bg-ink p-6 sm:p-10">
        <CaseStudyContent project={project} />
      </main>
    </div>
  );
}
