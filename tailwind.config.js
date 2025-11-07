/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './pages/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
    '*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui'],
        poppins: ['Poppins', 'sans-serif'],
        satoshi: ['Satoshi', 'sans-serif'],
        display: ['var(--font-display)', 'sans-serif'],
        alt: ['var(--font-alt)', 'sans-serif'],
      },
      colors: {
        prePrimary: '#F2EBFB',
        primary: '#8243E6',
        secondary: '#753CCF',
        cloud: '#F9FAFB',
        mist: '#F3F4F6',
        fog: '#EAECF0',
        silver: '#D1D5DB',
        smoke: '#9CA3AF',
        stone: '#6B7280',
        slate: '#4B5563',
        ink: '#151F2D',
        abyss: '#000413',
        alert: '#C62828',
        warning: '#FFA500',
        success: '#4AA564',
        purple: '#7942D1',
        flame: '#EF4800',
        sunbeam: '#FFA90F',
        indigo: '#0140B5',
        emerald: '#00BD5C',
        ocean: '#006DC7',
      },
      boxShadow: {
        light: '0 4px 6px rgba(177, 174, 174, 0.1)',
      },
      fontSize: {
        large: '22px',
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  plugins: [require('tailwindcss-animate')],
};
