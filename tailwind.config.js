/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        pitch: {
          DEFAULT: '#f8fafc',
          surface: '#ffffff',
          card: '#ffffff',
          muted: '#f1f5f9',
          border: '#e2e8f0',
          dark: '#0f172a',
          950: '#020617',
          900: '#0f172a',
          850: '#1e293b',
          800: '#334155',
          700: '#475569',
          600: '#64748b',
        },
        turf: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#16a34a', // Grass Primary
          600: '#15803d',
          700: '#166534', // Deep Grass Forest
          800: '#14532d',
          900: '#052e16',
        },
        chalk: {
          DEFAULT: '#0f172a', // Primary text on white
          50: '#ffffff',
          100: '#0f172a',
          200: '#1e293b',
          300: '#334155',
          400: '#64748b', // Muted text
          500: '#94a3b8',
          border: '#e2e8f0',
        },
      },
      fontFamily: {
        athletic: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        bs: '0 1px 2px rgba(0, 0, 0, 0.05)',
        'bs-md': '0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
        'bs-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.04)',
        'bs-focus': '0 0 0 0.25rem rgba(22, 163, 74, 0.25)',
      },
    },
  },
  plugins: [],
};
