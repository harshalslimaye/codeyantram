import { Box, Text } from 'ink';

import cli from '../../../package.json' with { type: 'json' };
import { useTheme } from '../context/theme-provider.js';
import { workingDirectory } from '../utils/working-directory.js';

type WelcomeProps = {
  compact: boolean;
  columns: number;
};

export function Welcome({ compact, columns }: WelcomeProps) {
  const { colors } = useTheme();
  const directory = workingDirectory();

  return (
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
  );
}
