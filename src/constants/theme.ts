import { Platform } from 'react-native';

// Premium color palette
export const Colors = {
  light: {
    text: '#1A1C20',
    textSecondary: '#6B778C',
    textTertiary: '#97A0AF',
    background: '#FAFBFC',
    backgroundElement: '#F4F5F7',
    backgroundSelected: '#DEEBFF',
    backgroundHover: '#EBECF0',
    surface: '#FFFFFF',
    surfaceHover: '#F4F5F7',
    border: '#DFE1E6',
    borderFocused: '#4C9AFF',
    // Brand
    primary: '#0052CC',
    primaryHover: '#0747A6',
    primaryLight: '#DEEBFF',
    accent: '#2684FF',
    // Semantic
    success: '#00875A',
    successLight: '#E3FCEF',
    warning: '#FF991F',
    warningLight: '#FFFAE6',
    danger: '#DE350B',
    dangerLight: '#FFEBE6',
    info: '#6554C0',
    infoLight: '#EAE6FF',
    // Priority
    priorityCritical: '#BF2600',
    priorityHigh: '#FF5630',
    priorityMedium: '#FF991F',
    priorityLow: '#36B37E',
    // Status
    statusTodo: '#6B778C',
    statusInProgress: '#0065FF',
    statusReview: '#6554C0',
    statusDone: '#00875A',
    // Glass
    glass: 'rgba(255, 255, 255, 0.72)',
    glassBorder: 'rgba(255, 255, 255, 0.18)',
    // Sidebar
    sidebar: '#0747A6',
    sidebarText: '#B3D4FF',
    sidebarActive: '#DEEBFF',
    sidebarHover: 'rgba(255,255,255,0.08)',
    // Chart colors
    chart1: '#0052CC',
    chart2: '#00B8D9',
    chart3: '#36B37E',
    chart4: '#FF5630',
    chart5: '#6554C0',
  },
  dark: {
    text: '#E6E8EB',
    textSecondary: '#9FADBC',
    textTertiary: '#738496',
    background: '#1D2125',
    backgroundElement: '#22272B',
    backgroundSelected: '#1C2B41',
    backgroundHover: '#282E33',
    surface: '#282E33',
    surfaceHover: '#2C333A',
    border: '#3D4449',
    borderFocused: '#579DFF',
    primary: '#579DFF',
    primaryHover: '#85B8FF',
    primaryLight: '#1C2B41',
    accent: '#85B8FF',
    success: '#4BCE97',
    successLight: '#1F3B2F',
    warning: '#F5CD47',
    warningLight: '#3D3522',
    danger: '#F87462',
    dangerLight: '#42221F',
    info: '#9F8FEF',
    infoLight: '#2B2541',
    priorityCritical: '#F87462',
    priorityHigh: '#F87462',
    priorityMedium: '#F5CD47',
    priorityLow: '#4BCE97',
    statusTodo: '#738496',
    statusInProgress: '#579DFF',
    statusReview: '#9F8FEF',
    statusDone: '#4BCE97',
    glass: 'rgba(40, 46, 51, 0.82)',
    glassBorder: 'rgba(255, 255, 255, 0.06)',
    sidebar: '#161A1D',
    sidebarText: '#9FADBC',
    sidebarActive: '#1C2B41',
    sidebarHover: 'rgba(255,255,255,0.06)',
    chart1: '#579DFF',
    chart2: '#60C6D2',
    chart3: '#4BCE97',
    chart4: '#F87462',
    chart5: '#9F8FEF',
  }
};

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  huge: 64,
};

export const Typography = {
  h1: { fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  h2: { fontSize: 24, fontWeight: '600' as const, lineHeight: 32 },
  h3: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  h4: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  bodyBold: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  captionBold: { fontSize: 12, fontWeight: '600' as const, lineHeight: 16 },
  micro: { fontSize: 10, fontWeight: '500' as const, lineHeight: 14 },
};

export const Radius = {
  xs: 3,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
};

export const Shadows = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 6 },
  xl: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.16, shadowRadius: 24, elevation: 10 },
};

export const Animation = {
  fast: 150,
  normal: 250,
  slow: 400,
};

export const MaxContentWidth = 1400;
export const SidebarWidth = 260;
export const SidebarCollapsedWidth = 64;

// Keep backward compat
export const BottomTabInset = Platform.select({ ios: 50, android: 80, default: 0 });
