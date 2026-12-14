/**
 * Design tokens — JavaScript mirror of the CSS custom properties.
 * Use these in: Motion `animate` objects, inline styles, canvas, dynamic SVG.
 * For Tailwind classes use the class names directly (they're cheaper).
 */

// ── Brand palette ─────────────────────────────────────────────────────────
export const colors = {
  // Core brand
  navy:   '#060D1A',
  green:  '#006A4E',
  red:    '#F42A41',
  gold:   '#C8A84B',

  // Navy scale
  navyScale: {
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
    950: '#060D1A',
  },

  // Surface hierarchy — dark UI panels
  surface: {
    0: '#060D1A',
    1: '#0B1628',
    2: '#102238',
    3: '#16304A',
    4: '#1C3A56',
  },

  // Light-mode semantic
  bg: {
    page:  '#F7F9FB',
    muted: '#EEF2F5',
  },
  text: {
    main: '#17202A',
    sub:  '#667085',
    hint: '#98A2B3',
  },
  border: {
    light: '#D9E1E7',
  },

  // Status
  success: '#16865A',
  warning: '#C98A00',
  error:   '#D92D20',
  info:    '#0066CC',
};

// ── Typography ────────────────────────────────────────────────────────────
export const typography = {
  fontSans:    "'Inter', 'Noto Sans Bengali', system-ui, sans-serif",
  fontBengali: "'Noto Sans Bengali', 'Inter', sans-serif",

  // Font sizes (px values matching tailwind.config fontSize scale)
  size: {
    displayLg:  48,
    display:    40,
    displaySm:  36,
    h1:         32,
    h2:         26,
    h3:         22,
    h4:         18,
    h5:         16,
    bodyLg:     17,
    body:       15,
    bodySm:     14,
    caption:    13,
    micro:      12,
    label:      11,
  },

  // Line heights
  lineHeight: {
    tight:    1.25,
    base:     1.5,
    relaxed:  1.65,
    loose:    1.8,
    // Bangla — wider line-height for correct rendering
    tightBn:  1.75,
    relaxedBn:1.9,
  },

  // Font weights
  weight: {
    normal:   400,
    medium:   500,
    semibold: 600,
    bold:     700,
  },
};

// ── Spacing (4px base grid) ───────────────────────────────────────────────
export const spacing = {
  0:  0,
  1:  4,
  2:  8,
  3:  12,
  4:  16,
  5:  20,
  6:  24,
  8:  32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
  32: 128,
};

// ── Border radius ─────────────────────────────────────────────────────────
export const radius = {
  xs:   4,
  sm:   6,
  base: 8,
  md:   10,
  lg:   12,
  xl:   16,
  '2xl':20,
  '3xl':24,
  '4xl':32,
  full: 9999,
};

// ── Shadows ───────────────────────────────────────────────────────────────
export const shadows = {
  xs:      '0 1px 2px rgba(0,0,0,0.05)',
  sm:      '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
  base:    '0 2px 4px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.04)',
  md:      '0 4px 8px rgba(0,0,0,0.09), 0 2px 4px rgba(0,0,0,0.05)',
  lg:      '0 8px 16px rgba(0,0,0,0.10), 0 4px 8px rgba(0,0,0,0.06)',
  xl:      '0 16px 32px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06)',
  // Dark-mode specific
  darkSm:  '0 1px 4px rgba(0,0,0,0.40), 0 1px 2px rgba(0,0,0,0.25)',
  darkMd:  '0 4px 12px rgba(0,0,0,0.50), 0 2px 4px rgba(0,0,0,0.30)',
  darkLg:  '0 8px 24px rgba(0,0,0,0.60), 0 4px 8px rgba(0,0,0,0.35)',
  // Brand glows
  green:   '0 4px 14px rgba(0,106,78,0.35)',
  greenLg: '0 8px 28px rgba(0,106,78,0.45)',
  gold:    '0 4px 14px rgba(200,168,75,0.28)',
  red:     '0 4px 14px rgba(244,42,65,0.30)',
};

// ── Motion / transitions ──────────────────────────────────────────────────
export const motion = {
  duration: {
    instant: 75,
    fast:    150,
    base:    200,
    slow:    300,
    enter:   350,
    page:    500,
  },

  ease: {
    smooth:   [0.4, 0, 0.2, 1],
    spring:   [0.34, 1.56, 0.64, 1],
    expoOut:  [0.16, 1, 0.3, 1],
    expoIn:   [0.7, 0, 0.84, 0],
    inOut:    [0.45, 0, 0.55, 1],
  },

  // Pre-built Motion animation objects
  variants: {
    fadeIn: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit:    { opacity: 0 },
    },
    slideUp: {
      initial: { opacity: 0, y: 16 },
      animate: { opacity: 1, y: 0 },
      exit:    { opacity: 0, y: 8 },
    },
    slideDown: {
      initial: { opacity: 0, y: -16 },
      animate: { opacity: 1, y: 0 },
      exit:    { opacity: 0, y: -8 },
    },
    slideInLeft: {
      initial: { opacity: 0, x: -16 },
      animate: { opacity: 1, x: 0 },
      exit:    { opacity: 0, x: -8 },
    },
    scaleIn: {
      initial: { opacity: 0, scale: 0.95 },
      animate: { opacity: 1, scale: 1 },
      exit:    { opacity: 0, scale: 0.97 },
    },
  },

  // Standard transition configs for Motion `transition` prop
  transition: {
    fast:   { duration: 0.15, ease: [0.4, 0, 0.2, 1] },
    base:   { duration: 0.20, ease: [0.4, 0, 0.2, 1] },
    slow:   { duration: 0.30, ease: [0.16, 1, 0.3, 1] },
    spring: { duration: 0.35, ease: [0.34, 1.56, 0.64, 1] },
    enter:  { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
    page:   { duration: 0.50, ease: [0.4, 0, 0.2, 1] },
  },
};

// ── Layout ────────────────────────────────────────────────────────────────
export const layout = {
  maxWidth: {
    content: '1200px',
    wide:    '1440px',
    reading: '68ch',
    narrow:  '480px',
  },

  // Mobile padding (px)
  mobilePadding: 16,

  // Desktop sidebar width
  sidebarWidth: 240,
  sidebarCollapsedWidth: 64,

  // Header height
  headerHeight: 320,
};

// ── Breakpoints (matches tailwind.config screens) ─────────────────────────
export const breakpoints = {
  xs:  390,
  sm:  640,
  md:  768,
  lg:  1024,
  xl:  1280,
  '2xl': 1440,
  '3xl': 1536,
};

// ── Z-index scale ─────────────────────────────────────────────────────────
export const zIndex = {
  below:    -1,
  base:     0,
  raised:   10,
  overlay:  20,
  dropdown: 30,
  sticky:   40,
  fixed:    50,
  modal:    60,
  popover:  70,
  toast:    80,
  tooltip:  90,
  top:      100,
};

// ── Ministry metadata ─────────────────────────────────────────────────────
export const ministries = [
  { id: 'mle',   nameEn: 'Ministry of Labour and Employment',          nameBn: 'শ্রম ও কর্মসংস্থান মন্ত্রণালয়',   color: '#C8A84B' },
  { id: 'moe',   nameEn: 'Ministry of Education',                       nameBn: 'শিক্ষা মন্ত্রণালয়',               color: '#006A4E' },
  { id: 'moef',  nameEn: 'Ministry of Environment, Forest and CC',      nameBn: 'পরিবেশ ও বন মন্ত্রণালয়',          color: '#16865A' },
  { id: 'moa',   nameEn: 'Ministry of Agriculture',                     nameBn: 'কৃষি মন্ত্রণালয়',                color: '#C98A00' },
  { id: 'mohfw', nameEn: 'Ministry of Health and Family Welfare',       nameBn: 'স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয়', color: '#0066CC' },
  { id: 'mof',   nameEn: 'Ministry of Finance',                         nameBn: 'অর্থ মন্ত্রণালয়',                color: '#F42A41' },
];

// ── Document types ────────────────────────────────────────────────────────
export const documentTypes = [
  { id: 'act',      labelEn: 'Acts & Laws',     labelBn: 'আইন ও বিধিমালা' },
  { id: 'circular', labelEn: 'Circulars',        labelBn: 'পরিপত্র' },
  { id: 'policy',   labelEn: 'Policies',         labelBn: 'নীতিমালা' },
  { id: 'gazette',  labelEn: 'Gazettes',         labelBn: 'গেজেট' },
  { id: 'rule',     labelEn: 'Rules',            labelBn: 'বিধিমালা' },
  { id: 'order',    labelEn: 'Orders',           labelBn: 'আদেশ' },
];
