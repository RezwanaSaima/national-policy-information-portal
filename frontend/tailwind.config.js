/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx}'],

  theme: {
    // ── Responsive breakpoints ───────────────────────────────────
    screens: {
      xs:  '390px',   // Mobile (iPhone 14 Pro)
      sm:  '640px',
      md:  '768px',
      lg:  '1024px',  // Tablet
      xl:  '1280px',
      '2xl': '1440px', // Desktop max
      '3xl': '1536px', // Wide desktop
    },

    extend: {
      // ── Brand & palette ─────────────────────────────────────────
      colors: {
        // Core brand
        'bd-green':  '#006A4E',   // Government Green — primary actions, active states
        'bd-red':    '#F42A41',   // Bangladesh Red — small accents, alerts only
        'bd-gold':   '#C8A84B',   // Heritage Gold — decorative, landmark, premium details
        'bd-navy':   '#060D1A',   // Deep Navy — header, nav, dark surfaces

        // Navy scale — dark UI surfaces
        navy: {
          50:  '#F0F4FA',
          100: '#D9E4F0',
          200: '#A8BEDA',
          300: '#7498BE',
          400: '#4A77A8',
          500: '#2E5A8C',
          600: '#1E4070',
          700: '#122A52',
          800: '#0B1E3D',
          900: '#081428',
          950: '#060D1A',  // Deepest background
        },

        // Dark surface layers (use for card/panel hierarchy)
        surface: {
          0: '#060D1A',   // Page background (darkest)
          1: '#0B1628',   // Card level 1
          2: '#102238',   // Card level 2 / elevated
          3: '#16304A',   // Hover / interactive
          4: '#1C3A56',   // Active / selected
        },

        // Light mode semantic (for light cards, modals, etc.)
        'bg-page':          '#F7F9FB',
        'bg-muted':         '#EEF2F5',
        'text-main':        '#17202A',
        'text-sub':         '#667085',
        'text-hint':        '#98A2B3',
        'border-light':     '#D9E1E7',

        // Semantic status
        success:  '#16865A',
        warning:  '#C98A00',
        error:    '#D92D20',
        info:     '#0066CC',

        // shadcn/ui CSS variable bridges
        border:      'hsl(var(--border))',
        input:       'hsl(var(--input))',
        ring:        'hsl(var(--ring))',
        background:  'hsl(var(--background))',
        foreground:  'hsl(var(--foreground))',
        primary: {
          DEFAULT:    'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT:    'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT:    'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT:    'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT:    'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT:    'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT:    'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
      },

      // ── Typography ───────────────────────────────────────────────
      fontFamily: {
        // English-first, Bangla fallback — covers mixed content
        sans:    ['Inter', 'Noto Sans Bengali', 'system-ui', 'sans-serif'],
        // Bangla-first — use on sections with primarily Bangla text
        bengali: ['Noto Sans Bengali', 'Inter', 'sans-serif'],
        // Monospace — for code, reference numbers
        mono:    ['JetBrains Mono', 'Fira Code', 'monospace'],
      },

      // Named font sizes matching design spec
      fontSize: {
        // Display / hero
        'display-lg': ['48px', { lineHeight: '1.12', letterSpacing: '-0.025em', fontWeight: '700' }],
        'display':    ['40px', { lineHeight: '1.15', letterSpacing: '-0.02em',  fontWeight: '700' }],
        'display-sm': ['36px', { lineHeight: '1.2',  letterSpacing: '-0.015em', fontWeight: '700' }],
        // Headings
        'h1': ['32px', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '700' }],
        'h2': ['26px', { lineHeight: '1.3',  letterSpacing: '-0.005em', fontWeight: '600' }],
        'h3': ['22px', { lineHeight: '1.35', fontWeight: '600' }],
        'h4': ['18px', { lineHeight: '1.4',  fontWeight: '600' }],
        'h5': ['16px', { lineHeight: '1.4',  fontWeight: '600' }],
        // Body
        'body-lg': ['17px', { lineHeight: '1.65' }],
        'body':    ['15px', { lineHeight: '1.6'  }],
        'body-sm': ['14px', { lineHeight: '1.55' }],
        // UI / metadata
        'caption':  ['13px', { lineHeight: '1.5'  }],
        'micro':    ['12px', { lineHeight: '1.45' }],
        'label':    ['11px', { lineHeight: '1.4', letterSpacing: '0.06em' }],
        'label-xs': ['10px', { lineHeight: '1.4', letterSpacing: '0.08em' }],
      },

      fontWeight: {
        thin:       '300',
        normal:     '400',
        medium:     '500',
        semibold:   '600',
        bold:       '700',
        extrabold:  '800',
      },

      lineHeight: {
        'tight-bn':  '1.75',   // Bangla needs more line height
        'relaxed-bn':'1.9',
      },

      // ── Spacing (4px base — extends Tailwind defaults) ───────────
      // Tailwind default: 1=4px, 2=8px, 3=12px, 4=16px, 5=20px, 6=24px, 8=32px, 10=40px, 12=48px, 16=64px, 20=80px
      // Extending with semantic sizes and larger values:
      spacing: {
        '13': '52px',
        '15': '60px',
        '17': '68px',
        '18': '72px',
        '22': '88px',
        '26': '104px',
        '30': '120px',
        '34': '136px',
        '68': '272px',
        '76': '304px',
        '84': '336px',
        '88': '352px',
        '92': '368px',
        '100': '400px',
        '112': '448px',
        '120': '480px',
        '128': '512px',
        '144': '576px',
        '160': '640px',
      },

      // ── Border radius ────────────────────────────────────────────
      borderRadius: {
        'none': '0px',
        'xs':   '4px',    // micro elements, status dots
        'sm':   '6px',    // small controls, tags
        DEFAULT: '8px',   // standard inputs, buttons
        'md':   '10px',   // button variants
        'lg':   '12px',   // cards (standard)
        'xl':   '16px',   // larger cards, panels
        '2xl':  '20px',   // modal, drawer, sheet
        '3xl':  '24px',   // hero card, feature container
        '4xl':  '32px',   // large decorative
        'full': '9999px', // pills, status badges
      },

      // ── Box shadows ──────────────────────────────────────────────
      boxShadow: {
        // Light / general
        'xs':    '0 1px 2px rgba(0,0,0,0.05)',
        'sm':    '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        DEFAULT: '0 2px 4px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.04)',
        'md':    '0 4px 8px rgba(0,0,0,0.09), 0 2px 4px rgba(0,0,0,0.05)',
        'lg':    '0 8px 16px rgba(0,0,0,0.10), 0 4px 8px rgba(0,0,0,0.06)',
        'xl':    '0 16px 32px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06)',
        '2xl':   '0 24px 48px rgba(0,0,0,0.15)',
        // Dark UI specific
        'dark-xs': '0 1px 2px rgba(0,0,0,0.30)',
        'dark-sm': '0 1px 4px rgba(0,0,0,0.40), 0 1px 2px rgba(0,0,0,0.25)',
        'dark-md': '0 4px 12px rgba(0,0,0,0.50), 0 2px 4px rgba(0,0,0,0.30)',
        'dark-lg': '0 8px 24px rgba(0,0,0,0.60), 0 4px 8px rgba(0,0,0,0.35)',
        // Brand color glows
        'green':    '0 4px 14px rgba(0,106,78,0.35)',
        'green-lg': '0 8px 28px rgba(0,106,78,0.45)',
        'gold':     '0 4px 14px rgba(200,168,75,0.28)',
        'red':      '0 4px 14px rgba(244,42,65,0.30)',
        'navy':     '0 4px 20px rgba(6,13,26,0.55)',
        // Inner
        'inner-sm': 'inset 0 1px 2px rgba(0,0,0,0.08)',
        'inner':    'inset 0 2px 4px rgba(0,0,0,0.10)',
        'none':     'none',
      },

      // ── Transitions ──────────────────────────────────────────────
      transitionDuration: {
        '75':  '75ms',
        '100': '100ms',
        '150': '150ms',
        DEFAULT: '200ms',
        '250': '250ms',
        '300': '300ms',
        '400': '400ms',
        '500': '500ms',
        '700': '700ms',
      },
      transitionTimingFunction: {
        DEFAULT:      'cubic-bezier(0.4, 0, 0.2, 1)',
        'smooth':     'cubic-bezier(0.4, 0, 0.2, 1)',  // Material ease
        'spring':     'cubic-bezier(0.34, 1.56, 0.64, 1)',  // Slight overshoot
        'expo-out':   'cubic-bezier(0.16, 1, 0.3, 1)',     // Fast then slow
        'expo-in':    'cubic-bezier(0.7, 0, 0.84, 0)',
        'in-out':     'cubic-bezier(0.45, 0, 0.55, 1)',
        'linear':     'linear',
      },

      // ── Max widths / layout ──────────────────────────────────────
      maxWidth: {
        'xs':       '320px',
        'sm':       '480px',
        'md':       '640px',
        'lg':       '768px',
        'xl':       '960px',
        '2xl':      '1200px',  // Standard content width
        '3xl':      '1440px',  // Wide desktop max
        'reading':  '68ch',    // Optimal reading width
        'narrow':   '480px',
        'content':  '1200px',
        'wide':     '1440px',
        'none':     'none',
      },

      // ── Z-index scale ────────────────────────────────────────────
      zIndex: {
        'below':    '-1',
        'base':     '0',
        'raised':   '10',
        'overlay':  '20',
        'dropdown': '30',
        'sticky':   '40',
        'fixed':    '50',
        'modal':    '60',
        'popover':  '70',
        'toast':    '80',
        'tooltip':  '90',
        'top':      '100',
      },

      // ── Keyframe animations ──────────────────────────────────────
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        'fade-out': {
          from: { opacity: '1' },
          to:   { opacity: '0' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-down': {
          from: { opacity: '0', transform: 'translateY(-16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-left': {
          from: { opacity: '0', transform: 'translateX(-16px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(16px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':       { opacity: '0.5' },
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        // Flag wave — see also .flag-wave in index.css
        'flag-wave': {
          '0%':   { transform: 'skewY(0deg) scaleX(1)' },
          '20%':  { transform: 'skewY(1.5deg) scaleX(0.98)' },
          '40%':  { transform: 'skewY(-1deg) scaleX(1.01)' },
          '60%':  { transform: 'skewY(1deg) scaleX(0.99)' },
          '80%':  { transform: 'skewY(-0.5deg) scaleX(1)' },
          '100%': { transform: 'skewY(0deg) scaleX(1)' },
        },
      },

      animation: {
        'fade-in':        'fade-in 0.2s ease-out',
        'fade-in-slow':   'fade-in 0.5s ease-out',
        'fade-out':       'fade-out 0.2s ease-in',
        'slide-up':       'slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-down':     'slide-down 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-left':  'slide-in-left 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-right': 'slide-in-right 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in':       'scale-in 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-soft':     'pulse-soft 2s ease-in-out infinite',
        'shimmer':        'shimmer 1.6s linear infinite',
        'spin-slow':      'spin-slow 3s linear infinite',
        'flag-wave':      'flag-wave 3s ease-in-out infinite',
      },
    },
  },

  plugins: [
    require('tailwindcss-animate'),
  ],
}
