import type { ReactNode } from 'react';

interface SectionShellProps {
  id: string;
  labelId: string;
  index: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export default function SectionShell({
  id,
  labelId,
  index,
  eyebrow,
  title,
  children,
  align = 'left',
  className = '',
}: SectionShellProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelId}
      className={`relative flex min-h-[100svh] w-full flex-col justify-center px-5 pb-14 pt-20 sm:px-8 lg:pl-14 lg:pr-20 ${className}`}
    >
      <div
        className={`mx-auto w-full max-w-[1180px] ${align === 'center' ? 'text-center' : ''}`}
      >
        <div
          className={`mb-2 inline-flex items-center gap-3 hud-label text-silver-300 ${
            align === 'center' ? 'justify-center' : ''
          }`}
        >
          <span className="text-signal-soft">{index}</span>
          <span className="h-px w-8 bg-metal-500" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>

        <h2 id={labelId} className="chapter-display max-w-3xl">
          {title}
        </h2>

        <div className="mt-5">{children}</div>
      </div>
    </section>
  );
}
