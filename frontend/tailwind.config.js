/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        industrial: {
          bg: '#f9fafb',
          card: 'rgba(255, 255, 255, 0.75)',
          border: 'rgba(229, 231, 235, 0.6)',
          glowCyan: '#06b6d4',
          glowBlue: '#2563eb',
          glowRed: '#ef4444',
          glowWarning: '#f59e0b',
        }
      },
      boxShadow: {
        'premium': '0 10px 30px -10px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.02)',
        'glow-cyan': '0 0 15px rgba(6, 182, 212, 0.2)',
        'glow-blue': '0 0 15px rgba(37, 99, 235, 0.2)',
        'glow-red': '0 0 20px rgba(239, 68, 68, 0.3)',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
