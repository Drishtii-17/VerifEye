/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: '#080909',
        charcoal: '#111211',
        graphite: '#1B1D1B',
        elevated: '#252725',
        'neon-lime': '#DFFF72',
        'soft-white': '#E8EAE5',
        'muted-grey': '#A5AAA4',
        'dim-grey': '#777D77',
        severity: {
          critical: '#F87171',
          high: '#FB923C',
          medium: '#FACC15',
          low: '#60A5FA',
          info: '#DFFF72',
          success: '#6EE7B7',
        },
        brand: {
          50: '#f7fee7',
          100: '#ecfccb',
          200: '#d9f99d',
          300: '#DFFF72',
          400: '#a3e635',
          500: '#84cc16',
          600: '#65a30d',
          700: '#4d7c0f',
          800: '#3f6212',
          900: '#365314',
          950: '#1a2e05',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
