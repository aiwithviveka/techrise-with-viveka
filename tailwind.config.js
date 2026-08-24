/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette for the platform
        brand: {
          dark:    '#0f172a', // deep navy — primary background
          panel:   '#1e293b', // slate — sidebar / panel backgrounds
          surface: '#334155', // lighter slate — cards, editor chrome
          accent:  '#6366f1', // indigo — primary interactive colour
          highlight: '#a5b4fc', // light indigo — headings, active states
          success: '#22c55e', // green — correct output
          error:   '#ef4444', // red — runtime errors
          warn:    '#f59e0b', // amber — warnings / hints
          text:    '#e2e8f0', // near-white — body text
          muted:   '#94a3b8', // slate-400 — secondary text
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}
