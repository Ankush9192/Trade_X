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
        background: '#0B0F19',
        surface: '#111827',
        card: '#161F30',
        'card-hover': '#1C273D',
        border: '#233044',
        'border-light': '#2F405B',
        brand: {
          50: '#EEF2FF',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
        },
        gain: {
          light: '#34D399',
          DEFAULT: '#10B981',
          dark: '#059669',
          bg: 'rgba(16, 185, 129, 0.12)',
        },
        loss: {
          light: '#F87171',
          DEFAULT: '#EF4444',
          dark: '#DC2626',
          bg: 'rgba(239, 68, 68, 0.12)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      }
    },
  },
  plugins: [],
}
