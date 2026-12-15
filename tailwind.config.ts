import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      xs: '365px',
      sm: '390px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
      '3xl': '1920px',
    },
    extend: {
      fontFamily: {
        display: ['var(--font-space-grotesk)', 'Space Grotesk', 'sans-serif'],
        body: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        hand: ['var(--font-caveat)', 'Caveat', 'cursive'],
        sans: ['var(--font-inter)', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-serif)', 'Instrument Serif', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        // adspeek v3 kit tokens
        brand: {
          blue: '#2B59FF',
          'blue-dark': '#1A3FD6',
          'blue-tint': '#E8EEFF',
          lime: '#D7F75B',
          navy: '#0B1533',
          'navy-800': '#131F45',
          'navy-line': '#243056',
          pink: '#FF5C8A',
          'pink-tint': '#FFD6E8',
          peach: '#FFE3B8',
          butter: '#FFF7B1',
          cork: '#F4E9D8',
          ground: '#F4F6FB',
          surface: '#FFFFFF',
          border: '#E3E7F0',
          'border-strong': '#D5DBE8',
          muted: '#556079',
          'dark-muted': '#C9D2E8',
          'google-star': '#F5B301',
          'trustpilot-green': '#00B67A',
        },
        // Backward compatibility for /quote and legacy sections
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
        night: 'rgb(var(--night-rgb) / <alpha-value>)',
        paper: 'rgb(var(--paper-rgb) / <alpha-value>)',
        card: 'rgb(var(--card-rgb) / <alpha-value>)',
        line: 'rgb(var(--line-rgb) / <alpha-value>)',
        muted: 'var(--muted, #6B7068)',
        dim: 'var(--dim, #A4A89F)',
        forest: 'var(--forest, #0F3D2E)',
        accent: 'var(--accent, #C8F03C)',
        white: '#FFFFFF',
        'line-strong': '#C9CCC3',
        body: '#3A3F38',
        placeholder: '#E7E9E1',
      },
      borderRadius: {
        pill: '999px',
        card: '24px',
        section: '36px',
        sticky: '6px',
      },
      boxShadow: {
        'hard-sm': '4px 4px 0 #0B1533',
        'hard-md': '5px 5px 0 #0B1533',
        hard: '8px 8px 0 #0B1533',
        'hard-lg': '10px 10px 0 #0B1533',
        soft: '0 18px 40px rgba(11, 21, 51, 0.18)',
      },
      maxWidth: {
        wrap: '1240px',
        panel: '1416px',
        container: '1240px',
      },
    },
  },
  plugins: [],
};

export default config;
