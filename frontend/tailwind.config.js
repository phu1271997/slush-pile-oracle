/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#faf8f3',
        ink: '#0c0c0d',
        red: '#c8421a',
        ochre: '#a57933',
        line: '#ded8cd',
        mist: '#f1eee7'
      },
      fontFamily: {
        serif: ['"Crimson Pro"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      boxShadow: {
        line: '0 1px 0 rgba(12, 12, 13, 0.08)'
      }
    }
  },
  plugins: [],
};
