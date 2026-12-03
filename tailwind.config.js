import plugin from 'tailwindcss/plugin'

const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Semantic tokens; values live in src/styles/tokens.css (graphite ramp).
      colors: {
        surface: {
          0: v('surface-0'),
          1: v('surface-1'),
          2: v('surface-2'),
          3: v('surface-3'),
        },
        fg: {
          DEFAULT: v('fg'),
          secondary: v('fg-secondary'),
          muted: v('fg-muted'),
        },
        line: v('line'),
        accent: { DEFAULT: v('accent'), fg: v('accent-fg') },
        positive: v('positive'),
        warning: v('warning'),
        negative: v('negative'),
        // Legacy names kept while components move to the tokens above.
        panel: v('surface-1'),
        panelraised: v('surface-2'),
        edge: v('surface-3'),
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', '"IBM Plex Sans Arabic"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        meta: ['12px', '16px'],
        caption: ['13px', '20px'],
        body: ['14px', '20px'],
        title: ['16px', '24px'],
      },
      borderRadius: {
        tag: '6px',
        control: '8px',
        card: '12px',
        panel: '16px',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [
    // named to match Tailwind v4's built-in variant, so a future upgrade
    // just deletes this plugin
    plugin(({ addVariant }) => {
      addVariant('pointer-coarse', '@media (pointer: coarse)')
      addVariant('pointer-fine', '@media (pointer: fine)')
    }),
  ],
}
