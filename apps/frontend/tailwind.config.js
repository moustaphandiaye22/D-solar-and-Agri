export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#edfdf4',
          100: '#d4f7e1',
          500: '#15a46d',
          700: '#0b6d48',
          900: '#083624',
        },
        sand: '#f6f0e6',
        ink: '#0f172a',
      },
      boxShadow: {
        soft: '0 24px 60px rgba(15, 23, 42, 0.12)',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['"Manrope"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
