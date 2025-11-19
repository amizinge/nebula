import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './hooks/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        nebula: {
          50: '#f5f7ff',
          100: '#e0ebff',
          500: '#5c6cff',
          600: '#3b3bdb',
          700: '#211f68'
        }
      },
      fontFamily: {
        display: ['\"Orbitron\"', 'sans-serif'],
        body: ['Inter', 'sans-serif']
      },
      backgroundImage: {
        'glass-stripes': 'linear-gradient(135deg, rgba(92,108,255,.2), rgba(59,59,219,.05))'
      }
    }
  },
  plugins: []
};

export default config;
