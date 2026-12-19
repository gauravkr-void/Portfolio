import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/content/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        void: 'rgb(var(--void-rgb) / <alpha-value>)',
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
        metal: {
          900: 'var(--metal-900)',
          700: 'var(--metal-700)',
          500: 'var(--metal-500)',
        },
        silver: {
          300: 'var(--silver-300)',
          100: 'var(--silver-100)',
        },
        pure: 'var(--white)',
        signal: {
          DEFAULT: 'var(--signal)',
          soft: 'var(--signal-soft)',
          glow: 'var(--signal-glow)',
        },
      },
      fontFamily: {
        display: ['var(--font-inter-tight)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        cinematic: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      maxWidth: {
        shell: '1600px',
      },
    },
  },
  plugins: [],
};

export default config;
