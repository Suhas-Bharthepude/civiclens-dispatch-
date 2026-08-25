/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    // Collapsed to a single 4px radius. The old scale had five values in play
    // (rounded, -md, -lg, -xl, -full) with no rule for choosing between them.
    // The legacy names are aliased rather than removed so existing markup keeps
    // rendering while the views are rebuilt.
    borderRadius: {
      none: '0',
      sm: '2px',
      DEFAULT: '4px',
      md: '4px',
      lg: '4px',
      xl: '4px',
      full: '9999px',
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      // Every colour is `rgb(var(--token) / <alpha-value>)` so opacity modifiers
      // such as border-sev-high/40 actually resolve. Referencing the variable
      // directly makes those classes generate nothing.
      colors: {
        background:  'rgb(var(--background) / <alpha-value>)',
        surface:     'rgb(var(--surface) / <alpha-value>)',
        raised:      'rgb(var(--surface-raised) / <alpha-value>)',
        border:      'rgb(var(--border) / <alpha-value>)',
        'border-strong': 'rgb(var(--border-strong) / <alpha-value>)',

        ink:         'rgb(var(--text-primary) / <alpha-value>)',
        'ink-2':     'rgb(var(--text-secondary) / <alpha-value>)',
        'ink-muted': 'rgb(var(--text-muted) / <alpha-value>)',

        accent:      'rgb(var(--accent) / <alpha-value>)',
        'accent-ink': 'rgb(var(--accent-ink) / <alpha-value>)',

        sev: {
          low:      'rgb(var(--severity-low) / <alpha-value>)',
          medium:   'rgb(var(--severity-medium) / <alpha-value>)',
          high:     'rgb(var(--severity-high) / <alpha-value>)',
          critical: 'rgb(var(--severity-critical) / <alpha-value>)',
        },
        state: {
          pending:  'rgb(var(--status-pending) / <alpha-value>)',
          active:   'rgb(var(--status-active) / <alpha-value>)',
          resolved: 'rgb(var(--status-resolved) / <alpha-value>)',
        },

        grid: 'rgb(var(--chart-grid) / <alpha-value>)',
        axis: 'rgb(var(--chart-axis) / <alpha-value>)',

        // Retained so the pre-rebuild views keep rendering; removed in phase 5.
        'surface-2':      'rgb(var(--surface-raised) / <alpha-value>)',
        'text-primary':   'rgb(var(--text-primary) / <alpha-value>)',
        'text-secondary': 'rgb(var(--text-secondary) / <alpha-value>)',
        'text-muted':     'rgb(var(--text-muted) / <alpha-value>)',
        'accent-fg':      'rgb(var(--accent-ink) / <alpha-value>)',
      },
      // Tightened for scanning density: a 28px row must hold a severity chip,
      // a timestamp and two lines of nothing-clipped text.
      fontSize: {
        display: ['1.75rem',   { lineHeight: '2rem',     fontWeight: '700' }],
        heading: ['0.9375rem', { lineHeight: '1.25rem',  fontWeight: '600' }],
        body:    ['0.875rem',  { lineHeight: '1.25rem' }],
        caption: ['0.8125rem', { lineHeight: '1.125rem', fontWeight: '500' }],
        label:   ['0.6875rem', { lineHeight: '1rem',     fontWeight: '600',
                                 letterSpacing: '0.06em' }],
      },
    },
  },
  plugins: [],
}
