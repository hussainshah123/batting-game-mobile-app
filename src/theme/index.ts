/**
 * Design tokens. Every screen pulls colors/spacing from here so the UI stays consistent.
 */

export const colors = {
  // Backgrounds: darkest at the base, surfaces layered lighter on top
  bg: '#070b1f',
  bgAlt: '#0a0e27',
  surface: '#111736',
  surfaceAlt: '#1a2148',
  surfaceMuted: 'rgba(255, 255, 255, 0.04)',

  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(124, 168, 255, 0.35)',

  // Brand
  primary: '#5b8cff',
  primaryDim: 'rgba(91, 140, 255, 0.14)',
  accent: '#9d6bff',
  accentDim: 'rgba(157, 107, 255, 0.14)',
  cyan: '#3ddad7',

  // Semantic
  success: '#2ee6a8',
  successDim: 'rgba(46, 230, 168, 0.14)',
  danger: '#ff5d73',
  dangerDim: 'rgba(255, 93, 115, 0.14)',
  warning: '#ffb020',
  warningDim: 'rgba(255, 176, 32, 0.14)',
  gold: '#ffd166',

  // Text
  text: '#f4f6ff',
  textMuted: 'rgba(244, 246, 255, 0.62)',
  textFaint: 'rgba(244, 246, 255, 0.38)',
  onPrimary: '#06102b',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const font = {
  h1: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '800' as const, letterSpacing: -0.3 },
  h3: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 14, fontWeight: '500' as const },
  label: { fontSize: 12, fontWeight: '700' as const, letterSpacing: 0.4 },
  caption: { fontSize: 11, fontWeight: '600' as const },
  mono: { fontSize: 15, fontWeight: '700' as const },
} as const;

/** Bot personality -> color, so the game and selection screens match. */
export const botColors = {
  safe: colors.success,
  smart: colors.cyan,
  risky: colors.warning,
  crazy: colors.danger,
} as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  }),
} as const;

export const currency = (n: number) =>
  `${n < 0 ? '-' : ''}${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
