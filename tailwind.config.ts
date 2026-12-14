import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          900: '#0b1f17',
          800: '#102c21',
          700: '#163c2c',
          600: '#1e4e39',
        },
        wine: {
          900: '#3b0a14',
          800: '#5a1020',
          700: '#7a1a2d',
          600: '#981f36',
        },
        cream: {
          50: '#fbf6ea',
          100: '#f4ecd6',
          200: '#e7dab5',
        },
        gold: {
          400: '#e7c97a',
          500: '#d4af37',
          600: '#a9892c',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gold-grad':
          'linear-gradient(135deg, #f5e6a3 0%, #d4af37 35%, #a9892c 60%, #f5e6a3 100%)',
        'silver-grad':
          'linear-gradient(135deg, #f1f1f1 0%, #c0c0c0 35%, #8a8a8a 60%, #f1f1f1 100%)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glow: {
          '0%,100%': { boxShadow: '0 0 20px rgba(212,175,55,0.15)' },
          '50%': { boxShadow: '0 0 40px rgba(212,175,55,0.35)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.6s ease-out both',
        glow: 'glow 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
