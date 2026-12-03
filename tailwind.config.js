/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./prodotti/**/*.html",
    "./privacy.html",
    "./cookie.html",
    "./termini.html",
    "./spedizioni-resi.html",
    "./assets/js/**/*.js",
    "./scripts/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF8F5",
        sand: "#E6DDD0",
        sandLight: "#F3EFEA",
        gold: "#C5A059",
        goldLight: "#DFC388",
        goldDark: "#8A6A2C",
        charcoal: "#2C2926",
        charcoalLight: "#5C5855",
        whatsappGreen: "#0E7A6D",
        whatsappHover: "#0A5C52"
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Montserrat", "-apple-system", "BlinkMacSystemFont", "sans-serif"]
      },
      boxShadow: {
        soft: "0 10px 40px -10px rgba(44, 41, 38, 0.06)",
        card: "0 4px 20px -2px rgba(44, 41, 38, 0.04)"
      }
    }
  },
  plugins: []
};
