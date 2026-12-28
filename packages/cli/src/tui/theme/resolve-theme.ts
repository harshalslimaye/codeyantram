import type { ColorSupportLevel } from 'chalk';

import { defaultThemeId, themes } from './registry.js';
import type { Theme } from './types.js';

const terminal = {
  id: 'terminal',
  name: 'Terminal',
  colors: {
    background: undefined,
    brand: { primary: 'magenta', highlight: undefined },
    text: { primary: undefined, secondary: undefined, muted: undefined },
    input: { background: undefined, marker: undefined, placeholder: undefined },
    status: { preview: 'yellow' },
  },
} as const satisfies Theme;

export function resolveTheme(
  requestedId: string | undefined,
  colorLevel: ColorSupportLevel,
): Theme {
  if (colorLevel < 3) {
    return terminal;
  }

  if (requestedId && Object.hasOwn(themes, requestedId)) {
    return themes[requestedId as keyof typeof themes];
  }
  return themes[defaultThemeId];
}
