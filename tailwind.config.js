/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          pink: '#ff00ff',
          blue: '#00ffff',
          green: '#00ff00',
          purple: '#a020f0',
        },
        'bg-dark': '#0a0a0f',
      },
      boxShadow: {
        glow: `0 0 20px rgba(255, 0, 255, 0.6)`,
        neon: `0 0 10px rgba(0, 255, 255, 0.5)`,
      },
    },
  },
  plugins: [
    function ({ addUtilities }: { addUtilities: any }) {
      const newUtilities = {
        '.shadow-glow': {
          boxShadow: '0 0 20px rgba(255, 0, 255, 0.6)',
        },
        '.shadow-neon': {
          boxShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
        },
        '.neon-glow': {
          textShadow: `0 0 10px ${({}: any) => /* will be overridden */}`,
        },
      }
      addUtilities(newUtilities, ['responsive', 'hover'])
    },
  ],
}