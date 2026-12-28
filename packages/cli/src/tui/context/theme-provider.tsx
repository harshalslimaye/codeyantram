import chalk from 'chalk';
import { createContext, useContext, type ReactNode } from 'react';

import { resolveTheme } from '../theme/resolve-theme.js';
import type { Theme } from '../theme/types.js';

type ThemeContextValue = Readonly<{
  currentTheme: Theme;
  colors: Theme['colors'];
}>;

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function useTheme(): ThemeContextValue {
  const theme = useContext(ThemeContext);

  if (!theme) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return theme;
}

export function ThemeProvider({ children, themeId }: { children: ReactNode; themeId?: string }) {
  const currentTheme = resolveTheme(themeId, chalk.level);

  return (
    <ThemeContext.Provider value={{ currentTheme, colors: currentTheme.colors }}>
      {children}
    </ThemeContext.Provider>
  );
}
