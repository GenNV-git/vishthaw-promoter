import type { Config } from 'tailwindcss';

/**
 * Brand tokens live in BOTH places on purpose:
 *  - globals.css declares them as CSS variables (single source of truth)
 *  - this config maps Tailwind utilities onto those same variables
 * So `bg-navy-900` and `var(--navy-900)` can never drift apart.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: 'rgb(var(--navy-950) / <alpha-value>)',
          900: 'rgb(var(--navy-900) / <alpha-value>)',
          800: 'rgb(var(--navy-800) / <alpha-value>)',
          700: 'rgb(var(--navy-700) / <alpha-value>)',
        },
        brand: {
          700: 'rgb(var(--brand-700) / <alpha-value>)',
          600: 'rgb(var(--brand-600) / <alpha-value>)',
          500: 'rgb(var(--brand-500) / <alpha-value>)',
          100: 'rgb(var(--brand-100) / <alpha-value>)',
          50: 'rgb(var(--brand-50) / <alpha-value>)',
        },
        gold: {
          700: 'rgb(var(--gold-700) / <alpha-value>)',
          600: 'rgb(var(--gold-600) / <alpha-value>)',
          500: 'rgb(var(--gold-500) / <alpha-value>)',
          400: 'rgb(var(--gold-400) / <alpha-value>)',
          300: 'rgb(var(--gold-300) / <alpha-value>)',
        },
        ivory: {
          100: 'rgb(var(--ivory-100) / <alpha-value>)',
          200: 'rgb(var(--ivory-200) / <alpha-value>)',
        },
        sand: {
          100: 'rgb(var(--sand-100) / <alpha-value>)',
          200: 'rgb(var(--sand-200) / <alpha-value>)',
        },
        charcoal: {
          900: 'rgb(var(--charcoal-900) / <alpha-value>)',
          700: 'rgb(var(--charcoal-700) / <alpha-value>)',
          500: 'rgb(var(--charcoal-500) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Garamond', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-display)', 'Garamond', 'Georgia', 'serif'],
      },
      borderRadius: {
        card: '10px',
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(13, 40, 68, 0.18)',
        soft: '0 20px 45px -20px rgba(13, 40, 68, 0.25)',
      },
      transitionTimingFunction: {
        premium: 'cubic-bezier(.22,1,.36,1)',
      },
    },
  },
  plugins: [],
};

export default config;
