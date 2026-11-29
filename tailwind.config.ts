import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter Tight', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-serif)', 'Instrument Serif', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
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
        // Backward compatibility fallbacks
        'line-strong': '#C9CCC3',
        body: '#3A3F38',
        placeholder: '#E7E9E1',
        'forest-line': '#3C6A5A',
        'forest-muted': '#B9CEC4',
        'forest-text': '#D3E0D9',
        'footer-text': '#D3D6CE',
        'footer-muted': '#9CA196',
        'footer-line': '#33372F',
      },
      borderRadius: {
        'hero-desktop': '28px',
        'hero-mobile': '22px',
        card: '20px',
        pill: '999px',
      },
      fontSize: {
        display: ['clamp(44px, 5.5vw, 76px)', { lineHeight: '0.98', letterSpacing: '-0.035em', fontWeight: '800' }],
        h2: ['clamp(32px, 4vw, 48px)', { lineHeight: '1.04', letterSpacing: '-0.03em', fontWeight: '800' }],
        h3: ['clamp(22px, 2.5vw, 26px)', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
        lead: ['clamp(17px, 1.8vw, 20px)', { lineHeight: '1.5' }],
        body: ['clamp(15px, 1.5vw, 17px)', { lineHeight: '1.55' }],
        label: ['14px', { letterSpacing: '-0.01em', fontWeight: '500' }],
      },
      maxWidth: {
        wrap: '1440px',
        container: '1440px',
      },
    },
  },
  plugins: [],
};

export default config;
