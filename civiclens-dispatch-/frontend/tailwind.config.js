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
      colors: {
        background:  'var(--background)',
        surface:     'var(--surface)',
        raised:      'var(--surface-raised)',
        border:      'var(--border)',
        'border-strong': 'var(--border-strong)',

        ink:         'var(--text-primary)',
        'ink-2':     'var(--text-secondary)',
        'ink-muted': 'var(--text-muted)',

        accent:      'var(--accent)',
        'accent-ink': 'var(--accent-ink)',

        sev: {
          low:      'var(--severity-low)',
          medium:   'var(--severity-medium)',
          high:     'var(--severity-high)',
          critical: 'var(--severity-critical)',
        },
        state: {
          pending:  'var(--status-pending)',
          active:   'var(--status-active)',
          resolved: 'var(--status-resolved)',
        },

        grid: 'var(--chart-grid)',
        axis: 'var(--chart-axis)',

        // Retained so the pre-rebuild views keep rendering; removed in phase 5.
        'surface-2':      'var(--surface-raised)',
        'text-primary':   'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted':     'var(--text-muted)',
        'accent-fg':      'var(--accent-ink)',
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
