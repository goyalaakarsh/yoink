/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-bg)',
        surface: {
          DEFAULT: 'var(--color-surface)',
          raised: 'var(--color-surface-raised)',
        },
        border: 'var(--color-border)',
        accent: {
          DEFAULT: 'var(--color-accent)',
          hover: 'var(--color-accent-hover)',
          muted: 'var(--color-accent-muted)',
        },
        destructive: 'var(--color-destructive)',
        info: 'var(--color-info)',
        warning: 'var(--color-warning)',
      },
      boxShadow: {
        'accent-sm': 'var(--shadow-accent-sm)',
        'accent-md': 'var(--shadow-accent-md)',
        'accent-lg': 'var(--shadow-accent-lg)',
      },
      dropShadow: {
        'accent-sm': '0 0 8px rgba(var(--color-accent-rgb), 0.4)',
        'accent-md': '0 0 12px rgba(var(--color-accent-rgb), 0.4)',
        'accent-lg': '0 0 25px rgba(var(--color-accent-rgb), 0.45)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
