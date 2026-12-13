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
        teal: {
          brand: '#0891B2',
          accent: '#0D9488',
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
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(7, 59, 96, 0.06), 0 1px 3px 0 rgba(7, 59, 96, 0.04)',
        'card-hover': '0 10px 24px -4px rgba(7, 59, 96, 0.10), 0 4px 8px -2px rgba(8, 145, 178, 0.08)',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fadeInUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fadeIn 0.3s ease-out both',
      },
    },
  },
  plugins: [],
};
