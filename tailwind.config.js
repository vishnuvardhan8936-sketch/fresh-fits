/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FCFAF8',
        surface: '#FFFFFF',
        linen: '#F3EFEA',
        ink: '#2C302E',
        muted: '#6B726E',
        sage: '#4A6B5D',
        'sage-dark': '#3A554A',
        terracotta: '#C07A60',
        whatsapp: '#2E8B57',
        border: '#EAE5DF',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(44, 48, 46, 0.06)',
        card: '0 8px 30px -6px rgba(44, 48, 46, 0.08)',
      },
    },
  },
  plugins: [],
};
