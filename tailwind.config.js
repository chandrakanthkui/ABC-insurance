import forms from '@tailwindcss/forms'

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0efff',
          500: '#0066cc',
          600: '#0052a3',
          700: '#003d7a',
        }
      },
      spacing: {
        safe: '16px',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      }
    },
  },
  plugins: [forms],
  corePlugins: {
    preflight: true,
  }
}
