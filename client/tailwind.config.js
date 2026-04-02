/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nature: {
          50: '#f0f9f0',
          100: '#e1f2e1',
          200: '#c2e5c2',
          300: '#a3d8a3',
          400: '#84cb84',
          500: '#65be65',
          600: '#519851',
          700: '#3d723d',
          800: '#294c29',
          900: '#142614',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

