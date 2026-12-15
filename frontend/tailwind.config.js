/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FFFFFF',
          100: '#FAF9F6',
          200: '#F3EFE6',
        },
        gold: {
          300: '#F3DC8B',
          400: '#E5C158',
          500: '#D4AF37',
          600: '#B8891B',
          700: '#8F6810',
        },
        obsidian: {
          950: '#0A0A0A',
          900: '#111111',
          800: '#1F1F1F',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        glass: '0 10px 35px rgba(17, 17, 17, 0.06)',
        glowGold: '0 8px 26px rgba(212, 175, 55, 0.28)',
        glowDark: '0 8px 24px rgba(17, 17, 17, 0.16)',
      },
    },
  },
  plugins: [],
};
