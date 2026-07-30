/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './lib/**/*.{js,jsx,ts,tsx}',
    './constants/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: '#0B1F1C',
          primary: '#0F6B63',
          secondary: '#1A8A80',
          accent: '#D97706',
          sos: '#C81E1E',
          surface: '#F3F7F6',
          muted: '#5C6F6B',
          border: '#D5E0DD',
          card: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: ['DMSans_400Regular'],
        'sans-medium': ['DMSans_500Medium'],
        'sans-bold': ['DMSans_700Bold'],
        display: ['SourceSerif4_600SemiBold'],
      },
    },
  },
  plugins: [],
};
