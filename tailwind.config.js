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
        // الوضع النهاري — سكري هادئ + أخضر تراثي عميق + برونزي (دون أبيض ناصع أو أزرق)
        cream: {
          bg: '#F6F2E9',
          card: '#FBF9F4',
          subtle: '#EFE9DC',
          border: '#E5DEC9',
          text: '#1F242D',
          muted: '#525B6B',
          emerald: '#1B4D3E',
          emeraldHover: '#143B2F',
          emeraldSoft: '#E6F0EC',
          bronze: '#8C6D46',
        },
        // الوضع الليلي — كحلي رمادي هادئ (Muted Slate Navy)
        slateNavy: {
          bg: '#202B37',
          card: '#283544',
          subtle: '#2F3E4F',
          border: '#364659',
          text: '#F2EFE9',
          muted: '#B4C0CE',
          gold: '#D4B475',
        },
      },
    },
  },
  plugins: [],
};
