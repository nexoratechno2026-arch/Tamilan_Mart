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
          50:  '#f0faf4',
          100: '#dcf5e7',
          200: '#bbead2',
          300: '#89d7b2',
          400: '#52b788',
          500: '#2d9c6b',
          600: '#1e7d53',
          700: '#196444',
          800: '#174f37',
          900: '#14412e',
          DEFAULT: '#2D6A4F',
        },
        secondary: '#52B788',
        accent: '#F4A261',
        'accent-dark': '#E76F51',
        natural: '#F8FFF4',
        dark: '#1B3A2D',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px rgba(45, 106, 79, 0.12)',
        'card-hover': '0 8px 30px rgba(45, 106, 79, 0.22)',
        'glow': '0 0 20px rgba(82, 183, 136, 0.4)',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #1B3A2D 0%, #2D6A4F 50%, #52B788 100%)',
        'card-gradient': 'linear-gradient(135deg, #f0faf4 0%, #ffffff 100%)',
        'accent-gradient': 'linear-gradient(135deg, #F4A261 0%, #E76F51 100%)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.4s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
