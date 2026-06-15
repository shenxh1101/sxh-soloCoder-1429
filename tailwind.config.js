/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'deep-sea': '#0a1628',
        'deep-sea-light': '#122845',
        'aqua-glow': '#00d4aa',
        'aqua-glow-dim': '#00a88a',
        'alarm-red': '#ff4757',
        'warning-yellow': '#ffa502',
        'normal-green': '#2ed573',
        'glass-bg': 'rgba(10, 22, 40, 0.75)',
        'glass-border': 'rgba(0, 212, 170, 0.2)',
      },
      fontFamily: {
        'tech': ['Orbitron', 'sans-serif'],
        'body': ['"Noto Sans SC"', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 20px rgba(0, 212, 170, 0.3)',
        'glow-strong': '0 0 30px rgba(0, 212, 170, 0.5)',
        'alarm-glow': '0 0 20px rgba(255, 71, 87, 0.5)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'alarm-blink': 'alarm-blink 0.5s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(0, 212, 170, 0.3)' },
          '50%': { boxShadow: '0 0 25px rgba(0, 212, 170, 0.6)' },
        },
        'alarm-blink': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.3' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
    },
  },
  plugins: [],
};
