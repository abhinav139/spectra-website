import type { Config } from 'tailwindcss';

// Spectra brand tokens are defined as CSS custom properties in app/globals.css
// (single source of truth). Tailwind references them here so utility classes
// like `text-gold` / `bg-blue-deep` stay in sync with the CSS variables.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        blue: {
          DEFAULT: 'var(--blue)',
          deep: 'var(--blue-deep)',
          dark: 'var(--blue-dark)',
          bright: 'var(--blue-bright)',
        },
        gold: {
          DEFAULT: 'var(--gold)',
          dark: 'var(--gold-dark)',
        },
        ink: {
          DEFAULT: 'var(--ink)',
          2: 'var(--ink-2)',
        },
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
