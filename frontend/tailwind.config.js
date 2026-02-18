/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f7f7',
          100: '#b3e6e6',
          200: '#80d4d4',
          300: '#4dc3c3',
          400: '#1ab1b1',
          500: '#0d9999',
          600: '#0a7777',
          700: '#085858',
          800: '#053838',
          900: '#031919',
        },
        accent: {
          50: '#f0e6ff',
          100: '#d1b3ff',
          200: '#b380ff',
          300: '#944dff',
          400: '#751aff',
          500: '#5700e6',
          600: '#4400b3',
          700: '#310080',
          800: '#1f004d',
          900: '#0c001a',
        }
      },
      fontFamily: {
        sans: ['Inter var', 'system-ui', 'sans-serif'],
        display: ['Satoshi', 'Inter var', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
