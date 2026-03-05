/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950:'#08090E', 900:'#0D1017', 800:'#131720', 700:'#1A2035', 600:'#232B3E', 500:'#2E3A50' },
        mint: { DEFAULT:'#34D399', dim:'rgba(52,211,153,0.12)', glow:'rgba(52,211,153,0.3)' },
        sky: { DEFAULT:'#38BDF8', dim:'rgba(56,189,248,0.12)' },
        coral: { DEFAULT:'#FB7185', dim:'rgba(251,113,133,0.12)' },
        gold: { DEFAULT:'#FBBF24', dim:'rgba(251,191,36,0.12)' },
        violet: { DEFAULT:'#A78BFA', dim:'rgba(167,139,250,0.12)' },
      },
      fontFamily: {
        sans: ['"Outfit"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.35s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        pulseDot: { '0%,100%': { opacity: 0.4 }, '50%': { opacity: 1 } },
      },
    },
  },
  plugins: [],
};
