'use client';

import { useSystemStore } from '@/lib/store';
import { siteConfig } from '@/content/site';

export function useChapter() {
  const chapter = useSystemStore((s) => s.chapter);
  const chapterIndex = useSystemStore((s) => s.chapterIndex);
  const scrollProgress = useSystemStore((s) => s.scrollProgress);

  const meta =
    siteConfig.chapters.find((c) => c.id === chapter) ?? siteConfig.chapters[1]!;

  return { chapter, chapterIndex, scrollProgress, meta };
}
