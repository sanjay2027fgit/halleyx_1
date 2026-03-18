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
          50: '#e6f5ff',
          100: '#ccebff',
          200: '#99d6ff',
          300: '#66c2ff',
          400: '#33adff',
          500: '#0099ff', // Neon Blue
          600: '#007acc',
          700: '#005c99',
          800: '#003d66',
          900: '#001f33',
        },
        background: '#000000',
      },
      boxShadow: {
        'neon': '0 0 10px rgba(0, 153, 255, 0.4), 0 0 20px rgba(0, 153, 255, 0.2)',
        'neon-strong': '0 0 15px rgba(0, 153, 255, 0.6), 0 0 30px rgba(0, 153, 255, 0.3)',
      }
    },
  },
  plugins: [],
}
