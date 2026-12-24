/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#FDCB04',
          yellowHover: '#E5B600',
          yellowSoft: '#3A2E07',
          green: '#3A9D23',
          greenHover: '#2E7E1B',
          greenSoft: '#102B1C',
          black: '#07110D',
          carbon: '#0C1B14',
          charcoal: '#12261C',
          border: '#234C38',
        },
        forest: {
          50: '#EEF6F0',
          100: '#D5EAD9',
          200: '#AED6B6',
          300: '#7DBD8A',
          400: '#4EA460',
          500: '#3A9D23',
          600: '#2E7E1B',
          700: '#1D5C2B',
          800: '#144324',
          900: '#0E2D1A',
          950: '#07110D',
        },
        amberoil: {
          50: '#FFFBEA',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FDCB04',
          500: '#E5B600',
          600: '#C49200',
          700: '#9A6E00',
        },
      },
      fontFamily: {
        display: ['"Poppins"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
      },
      boxShadow: {
        soft: '0 10px 32px -10px rgba(0, 0, 0, 0.45)',
        industrial: '0 18px 46px -12px rgba(0, 0, 0, 0.65)',
        glow: '0 0 0 1px rgba(253, 203, 4, 0.28), 0 14px 36px -12px rgba(58, 157, 35, 0.25)',
      },
    },
  },
  plugins: [],
};
