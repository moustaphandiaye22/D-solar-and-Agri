export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fdf2f6',
          100: '#fce6ef',
          200: '#f9c5d8',
          300: '#f493b3',
          400: '#ed5284',
          500: '#e8135a',
          600: '#d01050',
          700: '#ae0d42',
          800: '#910c38',
          900: '#7b0d32',
        },
        accent: {
          50:  '#edfaf4',
          100: '#d4f4e5',
          200: '#a5e8ca',
          300: '#6dd4a6',
          400: '#3dbf80',
          500: '#3daf7c',
          600: '#2d9265',
          700: '#247651',
          800: '#1d5e3f',
          900: '#164d33',
        },
        ink: '#0f172a',
        sand: '#f5f4f0',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        body:    ['"Manrope"', 'sans-serif'],
        sans:    ['"Manrope"', 'sans-serif'],
      },
      boxShadow: {
        soft:  '0 24px 60px rgba(15, 23, 42, 0.10)',
        card:  '0 1px 3px rgba(15, 23, 42, 0.06), 0 4px 12px rgba(15, 23, 42, 0.06)',
        'card-hover': '0 4px 16px rgba(15, 23, 42, 0.10), 0 12px 32px rgba(15, 23, 42, 0.08)',
        brand: '0 8px 24px rgba(232, 19, 90, 0.25)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      },
      keyframes: {
        'slide-down': {
          '0%':   { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'slide-down': 'slide-down 0.2s ease forwards',
        'fade-up':    'fade-up 0.3s ease forwards',
      },
    },
  },
  plugins: [],
};
