/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brown: {
          50:  '#fdf6ee',
          100: '#f9e8d0',
          200: '#f2cfa0',
          300: '#e9b06a',
          400: '#de8f3e',
          500: '#d4721f',
          600: '#b85a17',
          700: '#924416',
          800: '#7B3F00',
          900: '#5c2e00',
          950: '#3a1c00',
        },
        cream: {
          50:  '#fffdf7',
          100: '#FDF6E3',
          200: '#FAF0D7',
          300: '#F5E6C8',
          400: '#EDD8B0',
          500: '#E4C98F',
          600: '#D4B470',
          700: '#BE9A50',
          800: '#A07E34',
          900: '#7A601F',
        },
        gold: {
          50:  '#fefce8',
          100: '#fdf6c3',
          200: '#fbe98a',
          300: '#f8d547',
          400: '#f4bf1d',
          500: '#C9A84C',
          600: '#b8973a',
          700: '#9a7a28',
          800: '#7d6021',
          900: '#684f1e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(123, 63, 0, 0.12)',
        'glass-lg': '0 16px 48px rgba(123, 63, 0, 0.18)',
        'card': '0 2px 12px rgba(123, 63, 0, 0.08)',
        'card-hover': '0 8px 24px rgba(123, 63, 0, 0.16)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-16px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
