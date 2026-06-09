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
        navy: {
          dark: '#07111F',
          card: '#0D1E36',
          border: '#1E293B',
          light: '#132847',
        },
        cyan: {
          DEFAULT: '#00D4FF',
          dark: '#00B8DE',
          light: '#E6FBFF',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        critical: '#EF4444',
        neutral: '#F8FAFC',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        syne: ['Syne', 'sans-serif'],
        space: ['"Space Grotesk"', 'sans-serif'], // Keep fallback if used
      },
      boxShadow: {
        'cyan-glow': '0 0 15px rgba(0, 212, 255, 0.35)',
        'red-glow': '0 0 15px rgba(239, 68, 68, 0.35)',
        'green-glow': '0 0 15px rgba(34, 197, 94, 0.35)',
        'yellow-glow': '0 0 15px rgba(245, 158, 11, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ripple': 'ripple 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      keyframes: {
        ripple: {
          '0%': { transform: 'scale(0.8)', opacity: '0.5' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
