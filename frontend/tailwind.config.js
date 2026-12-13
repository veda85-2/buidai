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
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(7, 59, 96, 0.06), 0 2px 6px -1px rgba(7, 59, 96, 0.04)',
        'card-hover': '0 14px 32px -4px rgba(7, 59, 96, 0.14), 0 4px 12px -2px rgba(8, 145, 178, 0.12)',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(8, 145, 178, 0.25)' },
          '50%': { boxShadow: '0 0 0 8px rgba(8, 145, 178, 0)' },
        },
      },
      animation: {
        'fade-up': 'fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fadeIn 0.35s ease-out both',
        'slide-right': 'slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        'float-slow': 'floatSlow 5s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
