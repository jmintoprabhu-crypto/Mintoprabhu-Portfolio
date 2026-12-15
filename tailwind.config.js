/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pcb: {
          DEFAULT: '#0A2A20',
          deep: '#061B14',
          surface: '#0E3629',
          elevated: '#144435',
        },
        copper: {
          DEFAULT: '#D08A4E',
          light: '#E3A46B',
          dark: '#A66733',
        },
        silkscreen: {
          DEFAULT: '#EAE6D6',
          muted: '#C2BDAB',
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
