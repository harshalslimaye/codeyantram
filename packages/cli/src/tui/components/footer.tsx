import { Box, Text } from 'ink';

import { useTheme } from '../context/theme-provider.js';
import { workingDirectory } from '../utils/working-directory.js';

type FooterProps = {
  compact: boolean;
  isRawModeSupported: boolean;
};

export function Footer({ compact, isRawModeSupported }: FooterProps) {
  const { colors } = useTheme();
  const directory = workingDirectory();

  return (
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
  );
}
