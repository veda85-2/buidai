/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#073B60',
          dark: '#04263F',
          light: '#0E5280',
        },
        cyan: {
          brand: '#0891B2',
          light: '#06B6D4',
        },
        surface: {
          bg: '#F5F8FC',
          card: '#FFFFFF',
          text: '#102F46',
          muted: '#4B677D',
        },
        evidence: {
          supporting: '#15803D',
          conflicting: '#D97706',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(7, 59, 96, 0.06), 0 2px 6px -1px rgba(7, 59, 96, 0.04)',
        'card-hover': '0 12px 28px -4px rgba(7, 59, 96, 0.12), 0 4px 10px -2px rgba(8, 145, 178, 0.08)',
      },
    },
  },
  plugins: [],
};
