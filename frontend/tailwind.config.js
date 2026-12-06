/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        atelier: {
          bg: 'var(--bg-atelier)',
          surface: 'var(--bg-surface)',
          elevated: 'var(--bg-elevated)',
          linen: 'var(--bg-linen)',
          leather: 'var(--accent-leather)',
          brass: 'var(--accent-brass)',
          brassSoft: 'var(--accent-brass-soft)',
          ivory: 'var(--ink-ivory)',
          muted: 'var(--ink-muted)',
          espressoInk: 'var(--ink-espresso)',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        atelier: '0 24px 60px -16px rgba(8, 5, 4, 0.72)',
        linenCard: '0 18px 44px -18px rgba(27, 21, 18, 0.14)',
      },
    },
  },
  plugins: [],
};
