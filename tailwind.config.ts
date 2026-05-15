import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        oompaa: {
          base: '#b9dbf9',
          point: '#ff6600',
          'point-soft': '#fff3ec',
          black: '#111111',
          white: '#ffffff',
          gray: '#f5f5f5',
          border: '#e0e0e0',
        },
      },
      fontFamily: {
        sans: ['SUITE Variable', 'SUITE', 'sans-serif'],
      },
      maxWidth: {
        mobile: '420px',
      },
    },
  },
  plugins: [],
};

export default config;
