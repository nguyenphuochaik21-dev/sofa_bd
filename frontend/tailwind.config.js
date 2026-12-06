/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        atelier: {
          bg: 'rgb(var(--bg-atelier-rgb) / <alpha-value>)',
          surface: 'rgb(var(--bg-surface-rgb) / <alpha-value>)',
          elevated: 'rgb(var(--bg-elevated-rgb) / <alpha-value>)',
          linen: 'rgb(var(--bg-linen-rgb) / <alpha-value>)',
          leather: 'rgb(var(--accent-leather-rgb) / <alpha-value>)',
          brass: 'rgb(var(--accent-brass-rgb) / <alpha-value>)',
          brassSoft: 'var(--accent-brass-soft)',
          ivory: 'rgb(var(--ink-ivory-rgb) / <alpha-value>)',
          muted: 'rgb(var(--ink-muted-rgb) / <alpha-value>)',
          espressoInk: 'rgb(var(--ink-espresso-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        atelier: '0 24px 60px -16px rgba(8, 5, 4, 0.72)',
        atelierCard: '0 16px 40px -16px rgba(8, 5, 4, 0.56)',
        linenCard: '0 18px 44px -18px rgba(27, 21, 18, 0.14)',
      },
    },
  },
  plugins: [],
};
