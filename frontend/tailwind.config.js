/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dyslexia-friendly warm color palette
        cream: '#fffef0',
        warmWhite: '#faf8f0',
        softYellow: '#fff9e6',
        gentleBlue: '#e8f4f8',
        calmGreen: '#e8f5e9',
        softPeach: '#fff3e8',
        // Text colors
        darkText: '#2c2c2c',
        mutedText: '#5a5a5a',
        // Accent colors
        primary: '#4a90a4',
        primaryDark: '#3d7a8c',
        success: '#66bb6a',
        warning: '#ffb74d',
        struggled: '#ff8a65',
      },
      fontFamily: {
        // Dyslexia-friendly fonts
        dyslexic: ['OpenDyslexic', 'Comic Sans MS', 'sans-serif'],
        readable: ['Lexie Readable', 'Verdana', 'sans-serif'],
        clean: ['Atkinson Hyperlegible', 'Arial', 'sans-serif'],
      },
      letterSpacing: {
        dyslexic: '0.12em',
        wide: '0.08em',
      },
      lineHeight: {
        relaxed: '1.8',
        spacious: '2',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-soft': 'pulse 3s infinite',
        'wiggle': 'wiggle 0.5s ease-in-out',
        'celebrate': 'celebrate 0.6s ease-out',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        celebrate: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}

