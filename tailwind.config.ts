import type { Config } from 'tailwindcss';

// CodeReviewBot wears a GitHub dark look on purpose. It is a tool developers
// live in, so the surface stays quiet and the only colours that shout are the
// ones that carry meaning: the severity scale for issues and the score scale
// for the overall verdict. Every value here mirrors a CSS variable in
// app/globals.css so each shade has one source of truth.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0D1117',
        surface: '#161B22',
        raised: '#1C2128',
        border: '#30363D',
        ink: '#E6EDF3',
        muted: '#8B949E',
        subtle: '#6E7681',
        primary: '#58A6FF',
        'primary-hover': '#79C0FF',
        // Severity scale, critical down to info.
        critical: '#F85149',
        high: '#F0883E',
        medium: '#D29922',
        low: '#6E7681',
        info: '#58A6FF',
        // Overall score scale.
        'score-great': '#3FB950',
        'score-good': '#D29922',
        'score-poor': '#F85149',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'pulse-soft': 'pulse-soft 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
