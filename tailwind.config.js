/** @type {import('tailwindcss').Config} */
module.exports = {
  // RUTA CRÍTICA: Le dice a Tailwind dónde buscar las clases (en tu carpeta /public)
  content: [
    "./public/**/*.{html,js}"
  ],
  theme: {
    extend: {
      colors: {
        'dark-background': '#1a1a1a', 
        'red-accent': '#e53e3e',     
        'red-dark': '#c53030',       
        'gray-card': '#2d3748',      
        'light-text': '#edf2f7',     
        'green-price': '#68d391',    
        'blue-button': '#4299e1',    
      },
      backgroundImage: {
        'red-black-gradient': 'linear-gradient(to bottom, #1a1a1a, #330000)',
        'red-diagonal-gradient': 'linear-gradient(to bottom right, #1a1a1a, #440000)', 
      },
      boxShadow: {
        'red-glow': '0 0 15px rgba(229, 62, 62, 0.7)',
      }
    },
  },
  plugins: [],
}