import { homedir } from 'node:os';
import { sep } from 'node:path';

import { Box, Text, useApp, useInput, useStdin, useWindowSize } from 'ink';

import cli from '../../package.json' with { type: 'json' };
import { ThemeProvider, useTheme } from './context/theme-provider.js';
import { PromptInput } from './prompt-input.js';

function workingDirectory() {
  const home = homedir();
  const cwd = process.cwd();
  const path = cwd === home || cwd.startsWith(`${home}${sep}`) ? `~${cwd.slice(home.length)}` : cwd;

  return path.replace(/\p{Cc}/gu, '�');
}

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
  const directory = workingDirectory();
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
      <Box flexDirection="column" paddingLeft={compact ? 0 : 2}>
        <Text wrap="truncate">
          {columns >= 24 && <Text color={colors.brand.primary}>{'>_ '}</Text>}
          <Text bold color={colors.text.primary}>
            CodeYantram
          </Text>
          <Text color={colors.text.muted}> (v{cli.version})</Text>
        </Text>
        {!compact && (
          <>
            <Box paddingLeft={3}>
              <Text color={colors.text.secondary} wrap="truncate-start">
                {directory}
              </Text>
            </Box>
            <Box marginTop={1}>
              <Text color={colors.brand.highlight}>What are we building today?</Text>
            </Box>
          </>
        )}
      </Box>

      <Box flexGrow={1} />

      <PromptInput />
      <Box flexDirection="column" paddingLeft={2}>
        {!compact && (
          <Box>
            <Box flexShrink={0}>
              <Text color={colors.status.preview}>Preview</Text>
              <Text color={colors.text.muted}> · </Text>
            </Box>
            <Text color={colors.text.secondary} wrap="truncate-start">
              {directory}
            </Text>
          </Box>
        )}
        {isRawModeSupported && (
          <Text color={colors.text.muted} wrap="truncate">
            {compact ? 'Esc to exit' : 'Esc or Ctrl+C to exit'}
          </Text>
        )}
      </Box>
    </Box>
  );
}
