import type { Theme } from '../types.js';

const palette = {
  canvas: '#141413',
  surface: '#2B2A27',
  terracotta: '#D97757',
  highlight: '#EEA489',
  cream: '#FAF9F5',
  secondary: '#B0AEA5',
  muted: '#A19F95',
  olive: '#A6B58B',
} as const;

export const terracotta = {
  id: 'terracotta',
  name: 'Terracotta',
  colors: {
    background: palette.canvas,
    brand: {
      primary: palette.terracotta,
      highlight: palette.highlight,
    },
    text: {
      primary: palette.cream,
      secondary: palette.secondary,
      muted: palette.muted,
    },
    input: {
      background: palette.surface,
      marker: palette.highlight,
      placeholder: palette.muted,
    },
    status: {
      preview: palette.olive,
    },
  },
} as const satisfies Theme;
