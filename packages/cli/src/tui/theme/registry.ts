import { terracotta } from './themes/terracotta.js';
import type { Theme } from './types.js';

export const defaultThemeId = terracotta.id;

export const themes = {
  [terracotta.id]: terracotta,
} as const satisfies Readonly<Record<string, Theme>>;
