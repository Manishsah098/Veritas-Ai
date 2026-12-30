/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#040711',
          900: '#070c1a',
          850: '#0b1224',
          800: '#101a33',
          700: '#182547',
        },
        brand: {
          blue: '#3b82f6',
          indigo: '#6366f1',
          violet: '#8b5cf6',
          cyan: '#38bdf8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(2, 6, 23, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        'glow-blue': '0 0 40px -10px rgba(59, 130, 246, 0.45)',
        'glow-violet': '0 0 40px -10px rgba(139, 92, 246, 0.45)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        dashFlow: {
          to: { strokeDashoffset: '-36' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'float-delayed': 'floatSlow 8.5s ease-in-out 1.2s infinite',
        'pulse-soft': 'pulseSoft 3.5s ease-in-out infinite',
        'dash-flow': 'dashFlow 2.6s linear infinite',
      },
    },
  },
  plugins: [],
}
