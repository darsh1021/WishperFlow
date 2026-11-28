/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0B6B5F',
          dark: '#08534A',
          light: '#DDEFEB',
          soft: '#EAF4F1',
          bg: '#F3F6F5',
          text: '#10201E',
          muted: '#4A5A58',
          border: '#C9DAD6',
          divider: '#D5E0DD',
          amberBg: '#FFF3DC',
          amberBorder: '#B7791F',
          amberText: '#7A4A00',
        }
      },
      fontFamily: {
        sans: ['"Noto Sans"', '"Noto Sans Devanagari"', 'sans-serif'],
      },
      boxShadow: {
        'mic-ring': '0 0 0 10px #DDEFEB, 0 0 0 20px #EAF4F1',
        'mic-pulse': '0 0 0 14px rgba(221, 239, 235, 0.8), 0 0 0 28px rgba(234, 244, 241, 0.6)',
      }
    },
  },
  plugins: [],
}
