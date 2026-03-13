/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        zetic: '#34d399', // A modern green placeholder
        bgDark: '#0f172a',
        fgDark: '#334155'
      }
    },
  },
  plugins: [],
}
