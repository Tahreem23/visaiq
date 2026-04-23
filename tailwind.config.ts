import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#dbeafe',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
        },
      },
      boxShadow: {
        soft: '0 12px 28px rgba(15, 23, 42, 0.06)',
        panel: '0 1px 2px rgba(15, 23, 42, 0.05), 0 12px 36px rgba(15, 23, 42, 0.07)',
      },
    },
  },
  plugins: [],
} satisfies Config;
