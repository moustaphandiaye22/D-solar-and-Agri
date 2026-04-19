export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#edfdf4',
          100: '#d4f7e1',
          200: '#a5f0cc',
          300: '#6ddcae',
          400: '#30be87',
          500: '#15a46d',
          600: '#0f8c5c',
          700: '#0b6d48',
          800: '#095a3c',
          900: '#083624',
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
        brand: '0 8px 24px rgba(15, 164, 109, 0.25)',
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
