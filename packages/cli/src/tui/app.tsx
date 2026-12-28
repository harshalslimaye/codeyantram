import { Box, useApp, useInput, useStdin, useWindowSize } from 'ink';

import { Footer } from './components/footer.js';
import { PromptInput } from './components/prompt-input.js';
import { Welcome } from './components/welcome.js';
import { ThemeProvider, useTheme } from './context/theme-provider.js';

export function App() {
  return (
    <ThemeProvider>
      <ThemedRoot />
    </ThemeProvider>
  );
}

function ThemedRoot() {
  const { colors } = useTheme();
  const { exit } = useApp();
  const { isRawModeSupported } = useStdin();
  const { columns, rows } = useWindowSize();
  const compact = rows < 12 || columns < 32;

  useInput(
    (_input, key) => {
      if (key.escape) {
        exit();
      }
    },
    { isActive: isRawModeSupported },
  );

  return (
    <Box
      backgroundColor={colors.background}
      flexDirection="column"
      height={rows}
      paddingY={compact ? 0 : 1}
    >
      <Welcome compact={compact} columns={columns} />

      <Box flexGrow={1} />

      <PromptInput />
      <Footer compact={compact} isRawModeSupported={isRawModeSupported} />
    </Box>
  );
}
