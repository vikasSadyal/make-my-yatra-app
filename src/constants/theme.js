/**
 * Official design tokens for Light and Dark modes matching makesmyyatra.com.
 */
export const COLORS = {
  // Core CSS :root tokens (Light)
  ink: '#20242c',
  muted: '#667085',
  blue: '#2878c8',
  brightBlue: '#008cff',
  searchBorder: '#2f6fd0',
  searchIconRing: '#1b2a4a',
  blueGradStart: '#53b2fe',
  blueGradEnd: '#065af3',

  // Gold & cream tokens
  gold: '#bd922d',
  goldDark: '#a87b12',
  goldBorder: '#d4a437',
  goldBright: '#f5c542',
  goldSoftBg: '#fffaf0',
  cream: '#fbf7e9',
  pillGradStart: '#f8f0d4',
  pillGradEnd: '#f0e3b3',
  pillBorder: '#e3d29a',
  tileGradStart: '#f9f2df',
  tileGradEnd: '#f2ebd9',
  tileBorder: '#ecdcb3',

  // Surfaces & borders
  surface: '#ffffff',
  card: '#ffffff',
  background: '#f5f7fa',
  line: '#e8e8e8',
  inputBorder: '#cbd5e1',
  navDark: '#28241e',

  // Status pills from site CSS
  emeraldBg: '#eaf6f0',
  emeraldBorder: '#cde9dc',
  emeraldText: '#278b70',
  bizBg: '#fde8ec',
  bizText: '#d6244b',

  // Skeleton shimmer tones
  skeletonBase: '#dce4ef',
  skeletonHighlight: 'rgba(255,255,255,0.78)',
  skeletonGold: '#f4ead1',

  // Aliases for readability across screens
  primary: '#2878c8',
  primaryLight: '#eaf5ff',
  primaryBorder: '#cfe2fb',
  accent: '#a87b12',
  accentSoft: '#fffaf0',
  accentBorder: '#d4a437',
  border: '#e8e8e8',
  textPrimary: '#20242c',
  textSecondary: '#344054',
  textMuted: '#667085',
  successBg: '#eaf6f0',
  successText: '#278b70',
  warningBg: '#fffaf0',
  warningText: '#a87b12',
};

export const DARK_COLORS = {
  ...COLORS,
  ink: '#f8fafc',
  muted: '#94a3b8',
  blue: '#60a5fa',
  searchBorder: '#3b82f6',
  searchIconRing: '#93c5fd',

  gold: '#f5c542',
  goldDark: '#f5c542',
  goldBorder: '#9b7420',
  goldSoftBg: '#262012',
  cream: '#211c11',
  pillGradStart: '#3a3019',
  pillGradEnd: '#2b2312',
  pillBorder: '#7c6022',
  tileGradStart: '#282214',
  tileGradEnd: '#1f1a0f',
  tileBorder: '#4f3f1c',

  surface: '#0f172a',
  card: '#162033',
  background: '#1e293b',
  line: '#263449',
  inputBorder: '#334155',

  emeraldBg: '#0d2b22',
  emeraldBorder: '#1b4f3e',
  emeraldText: '#34d399',
  bizBg: '#3a1623',
  bizText: '#fb7185',

  skeletonBase: '#243146',
  skeletonHighlight: 'rgba(255,255,255,0.14)',
  skeletonGold: '#312917',

  primary: '#60a5fa',
  primaryLight: '#172554',
  primaryBorder: '#1e3a8a',
  accent: '#f5c542',
  accentSoft: '#262012',
  accentBorder: '#9b7420',
  border: '#263449',
  textPrimary: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  successBg: '#0d2b22',
  successText: '#34d399',
  warningBg: '#262012',
  warningText: '#f5c542',
};

export function getThemeColors(mode) {
  return mode === 'dark' ? DARK_COLORS : COLORS;
}

export const FONTS = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
};

export const SPACING = {
  screenPadding: 16,
  cardRadius: 18,
};
