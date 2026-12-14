/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F7F9',
        surface: '#FFFFFF',
        'surface-subtle': '#F8FAFC',
        'surface-muted': '#EEF3F7',
        'ink-primary': '#0F2430',
        'ink-secondary': '#3B505E',
        'ink-muted': '#607483',
        'border-hairline': '#DCE4EA',
        'border-strong': '#C3D0DA',
        brand: {
          DEFAULT: '#0B6E75',
          hover: '#095A60',
          soft: '#EBF6F7',
          border: '#B8DFE2',
        },
        primary: {
          DEFAULT: '#0F2430',
          hover: '#1B3849',
        },
        critical: {
          DEFAULT: '#C81E2B',
          hover: '#A81722',
          soft: '#FEF2F3',
          ink: '#991B24',
          border: '#F7C6CA',
        },
        warning: {
          DEFAULT: '#B45309',
          soft: '#FFFBEB',
          ink: '#92400E',
          border: '#FDE1A9',
        },
        safe: {
          DEFAULT: '#157F3D',
          soft: '#ECFDF3',
          ink: '#146331',
          border: '#BCEAC9',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        badge: '6px',
        control: '8px',
        panel: '12px',
        dialog: '14px',
      },
      boxShadow: {
        panel: '0 1px 2px rgba(15, 36, 48, 0.04)',
        dialog: '0 20px 50px -12px rgba(15, 36, 48, 0.22), 0 4px 12px -2px rgba(15, 36, 48, 0.08)',
        toast: '0 10px 25px -5px rgba(15, 36, 48, 0.25)',
      },
      keyframes: {
        'scan-line': {
          '0%, 100%': { transform: 'translateY(0%)' },
          '50%': { transform: 'translateY(176px)' },
        },
        'dialog-in': {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.985)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'scan-line': 'scan-line 2.2s ease-in-out infinite',
        'dialog-in': 'dialog-in 180ms cubic-bezier(0.2, 0, 0, 1)',
        'toast-in': 'toast-in 180ms ease-out',
      },
    },
  },
  plugins: [],
};
