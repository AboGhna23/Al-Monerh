/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        amiri: ['"Amiri"', 'Georgia', 'serif'],
      },
      colors: {
        // الوضع النهاري — سكري هادئ ورصين (دون أبيض ناصع)
        cream: {
          bg: '#F6F2E9',
          card: '#FBF9F4',
          subtle: '#EFE9DC',
          border: '#E5DEC9',
          text: '#1F242D',
          muted: '#525B6B',
          accent: '#1B365D',
          bronze: '#8C6D46',
        },
        // الوضع الليلي — كحلي عميق
        navy: {
          bg: '#0C1628',
          card: '#13223A',
          subtle: '#1A2D4B',
          border: '#223656',
          text: '#F2EFE9',
          muted: '#A6B5C9',
          gold: '#D4B475',
          accent: '#7CA3D6',
        },
      },
    },
  },
  plugins: [],
};
