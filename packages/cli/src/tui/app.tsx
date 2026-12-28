import { homedir } from 'node:os';
import { sep } from 'node:path';

import { Box, Text, useApp, useInput, useStdin, useWindowSize } from 'ink';

import cli from '../../package.json' with { type: 'json' };
import { PromptInput } from './prompt-input.js';

function workingDirectory() {
  const home = homedir();
  const cwd = process.cwd();
  const path = cwd === home || cwd.startsWith(`${home}${sep}`) ? `~${cwd.slice(home.length)}` : cwd;

  return path.replace(/\p{Cc}/gu, '�');
}

export function App() {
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
    <Box flexDirection="column" height={rows} paddingY={compact ? 0 : 1}>
      <Box flexDirection="column" paddingLeft={compact ? 0 : 2}>
        <Text wrap="truncate">
          {columns >= 24 && <Text color="blueBright">{'>_ '}</Text>}
          <Text bold>CodeYantram</Text>
          <Text dimColor> (v{cli.version})</Text>
        </Text>
        {!compact && (
          <>
            <Box paddingLeft={3}>
              <Text dimColor wrap="truncate-start">
                {directory}
              </Text>
            </Box>
            <Box marginTop={1}>
              <Text color="blueBright">What are we building today?</Text>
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
              <Text color="yellow">Preview</Text>
              <Text dimColor> · </Text>
            </Box>
            <Text color="green" wrap="truncate-start">
              {directory}
            </Text>
          </Box>
        )}
        {isRawModeSupported && (
          <Text dimColor wrap="truncate">
            {compact ? 'Esc to exit' : 'Esc or Ctrl+C to exit'}
          </Text>
        )}
      </Box>
    </Box>
  );
}
