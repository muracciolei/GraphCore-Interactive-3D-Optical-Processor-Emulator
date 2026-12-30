/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          50: '#1a1d24',
          100: '#15181e',
          200: '#101218',
          300: '#0c0e13',
          400: '#080a0e',
          500: '#05080e',
          600: '#04060b',
          700: '#030408',
          800: '#020306',
          900: '#010103',
        },
        spectral: {
          0: '#ff0000',   // λ0 - Red
          1: '#ff4000',   // λ1
          2: '#ff8000',   // λ2 - Orange
          3: '#ffbf00',   // λ3
          4: '#ffff00',   // λ4 - Yellow
          5: '#bfff00',   // λ5
          6: '#80ff00',   // λ6 - Green
          7: '#40ff00',   // λ7
          8: '#00ff00',   // λ8 - Bright Green
          9: '#00ff40',   // λ9
          10: '#00ff80',  // λ10 - Cyan
          11: '#00ffbf',  // λ11
          12: '#00ffff',  // λ12 - Cyan
          13: '#00bfff',  // λ13
          14: '#0080ff',  // λ14 - Blue
          15: '#0040ff',  // λ15 - Deep Blue
        },
        metal: {
          100: '#e8e8e8',
          200: '#c0c0c0',
          300: '#a0a0a0',
          400: '#808080',
          500: '#606060',
          600: '#484848',
          700: '#383838',
          800: '#282828',
          900: '#181818',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'signal-flow': 'signalFlow 2s linear infinite',
        'interference': 'interference 1.5s ease-in-out infinite',
      },
      keyframes: {
        signalFlow: {
          '0%': { strokeDashoffset: '100' },
          '100%': { strokeDashoffset: '0' },
        },
        interference: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        },
      },
    },
  },
  plugins: [],
}