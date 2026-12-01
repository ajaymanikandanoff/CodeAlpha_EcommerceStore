/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          50: '#f5f6f7',
          100: '#e7e9ec',
          200: '#cdd2d8',
          300: '#a8b1bc',
          400: '#788596',
          500: '#566575',
          600: '#414e5c',
          700: '#35404b',
          800: '#2e3740',
          900: '#28313a',
          950: '#0d1218',
        },
        champagne: {
          50: '#fbf8f0',
          100: '#f4ecd7',
          200: '#e8d6ac',
          300: '#dbba79',
          400: '#cd9e4d',
          500: '#b98636',
          600: '#9e6b2c',
          700: '#805128',
          800: '#6a4328',
          900: '#5b3926',
        },
        bone: '#f7f5f0',
        mist: '#edf0f2',
      },
      boxShadow: {
        soft: '0 18px 50px -24px rgba(13,18,24,.28)',
        lift: '0 30px 70px -30px rgba(13,18,24,.42)',
        glow: '0 0 0 1px rgba(219,186,121,.35), 0 18px 50px -20px rgba(185,134,54,.4)',
      },
      backgroundImage: {
        noise: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.045'/%3E%3C/svg%3E\")",
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
}
