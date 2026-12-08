/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        canvas: '#F4F6F9',
        asphalt: '#0E1214',
        ink: '#0B1B33',
        cobalt: { DEFAULT: '#0042BD', 50: '#EEF3FD', 100: '#D9E4FA', 600: '#0042BD', 700: '#00339A', 900: '#0A1E4A' },
        terracotta: { DEFAULT: '#D94E2A', 50: '#FDF1EE', 100: '#FADDD4' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)',
        pop: '0 12px 32px -8px rgba(16,24,40,0.18)',
      },
    },
  },
  plugins: [],
};
