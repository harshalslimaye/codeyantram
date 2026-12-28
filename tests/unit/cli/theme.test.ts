import { describe, expect, it } from 'vitest';

import { defaultThemeId, themes } from '../../../packages/cli/src/tui/theme/registry.js';
import { resolveTheme } from '../../../packages/cli/src/tui/theme/resolve-theme.js';
import { terracotta } from '../../../packages/cli/src/tui/theme/themes/terracotta.js';

function luminance(color: string) {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(color.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(foreground: string, background: string) {
  const values = [luminance(foreground), luminance(background)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}

describe('resolveTheme', () => {
  it.each([undefined, '', 'unknown', 'constructor', 'terminal', 'terracotta'])(
    'selects Terracotta on truecolor for theme ID %s',
    (id) => {
      expect(defaultThemeId).toBe('terracotta');
      expect(resolveTheme(id, 3)).toBe(themes[defaultThemeId]);
    },
  );

  it.each([0, 1, 2] as const)('selects Terminal at color level %i', (colorLevel) => {
    const theme = resolveTheme('terracotta', colorLevel);
    expect(theme.id).toBe('terminal');
    expect(theme.colors.background).toBeUndefined();
    expect(theme.colors.input.background).toBeUndefined();
    expect(theme.colors.text).toEqual({
      primary: undefined,
      secondary: undefined,
      muted: undefined,
    });
    expect(theme.colors.brand.primary).toBe('magenta');
    expect(theme.colors.status.preview).toBe('yellow');
  });
});

describe('Terracotta contrast', () => {
  const { colors } = terracotta;

  it.each([
    { role: 'logo', foreground: colors.brand.primary, background: colors.background },
    { role: 'question', foreground: colors.brand.highlight, background: colors.background },
    { role: 'name', foreground: colors.text.primary, background: colors.background },
    { role: 'directory', foreground: colors.text.secondary, background: colors.background },
    { role: 'muted details', foreground: colors.text.muted, background: colors.background },
    { role: 'preview label', foreground: colors.status.preview, background: colors.background },
    { role: 'prompt marker', foreground: colors.input.marker, background: colors.input.background },
    {
      role: 'placeholder',
      foreground: colors.input.placeholder,
      background: colors.input.background,
    },
    { role: 'draft', foreground: colors.text.primary, background: colors.input.background },
    {
      role: 'inverse placeholder',
      foreground: colors.input.background,
      background: colors.input.placeholder,
    },
    { role: 'inverse draft', foreground: colors.input.background, background: colors.text.primary },
  ])('meets 4.5:1 for $role', ({ foreground, background }) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([colors.input.placeholder, colors.text.primary])(
    'provides at least 3:1 contrast for an inverse cursor with %s',
    (foreground) => {
      expect(contrast(foreground, colors.input.background)).toBeGreaterThanOrEqual(3);
    },
  );
});
