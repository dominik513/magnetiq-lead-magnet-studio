/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F3F1FD',
          100: '#E8E4FB',
          200: '#D4CCF7',
          300: '#B5A6F0',
          400: '#947CE8',
          500: '#7257E8',
          600: '#6245D6',
          700: '#5237B8',
          800: '#442F96',
          900: '#39287A',
        },
        ink: {
          900: '#19172A',
          800: '#25233A',
          700: '#35324D',
          600: '#4D4966',
          500: '#6B6885',
          400: '#8E8BA6',
          300: '#B5B3C7',
          200: '#D8D7E3',
          100: '#ECEBF2',
          50: '#F8F8FC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(25, 23, 42, 0.04), 0 4px 12px rgba(25, 23, 42, 0.03)',
        'card-hover': '0 4px 8px rgba(25, 23, 42, 0.06), 0 12px 28px rgba(25, 23, 42, 0.08)',
        soft: '0 2px 8px rgba(114, 87, 232, 0.12)',
      },
      borderRadius: {
        xl: '14px',
        '2xl': '16px',
      },
    },
  },
  plugins: [],
}
