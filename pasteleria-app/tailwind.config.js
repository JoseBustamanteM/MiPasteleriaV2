/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        cereza: '#E63946',
        'cereza-hover': '#C1121F',
        fondo: '#F9F9F9',
        texto: '#333333',
        'verde-suave': '#A8E6CF',
        'rojo-suave': '#FF8A80',
      },
    },
  },
  plugins: [],
};