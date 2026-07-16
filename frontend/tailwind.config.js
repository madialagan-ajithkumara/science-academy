/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "royal-blue": "#1565C0",
        "dark-navy": "#0D47A1",
        "success-green": "#2E7D32",
        "warning-orange": "#F57C00",
        "error-red": "#D32F2F",
      },
    },
  },
  plugins: [],
};
