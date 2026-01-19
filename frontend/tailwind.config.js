/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#5B93FF',
        secondary: '#1F1F1F',
        accent: '#25262B',
      },
    },
  },
  plugins: [],
}
