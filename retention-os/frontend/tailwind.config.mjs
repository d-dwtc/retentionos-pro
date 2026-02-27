/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        crypto: {
          50: '#f8f9fa',
          100: '#f1f3f5',
          900: '#0a0e27',
        },
      },
    },
  },
  plugins: [],
  darkMode: 'class',
};