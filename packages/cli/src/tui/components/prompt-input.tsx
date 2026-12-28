import { stripVTControlCharacters } from 'node:util';

import { Box, Text, useInput, usePaste, useStdin, useWindowSize, type Key } from 'ink';
import { useState } from 'react';
import stringWidth from 'string-width';

import { useTheme } from '../context/theme-provider.js';

type Draft = {
  text: string;
  cursor: number;
};

const graphemes = new Intl.Segmenter();

function insert({ text, cursor }: Draft, input: string): Draft {
  const value = stripVTControlCharacters(input).replace(/\p{Cc}/gu, '');
  if (!value) {
    return { text, cursor };
  }
  return {
    text: text.slice(0, cursor) + value + text.slice(cursor),
    cursor: cursor + value.length,
  };
}

function edit(draft: Draft, input: string, key: Key): Draft {
  const { text, cursor } = draft;
  if (key.home || (key.ctrl && input === 'a')) {
    return { text, cursor: 0 };
  }
  if (key.end || (key.ctrl && input === 'e')) {
    return { text, cursor: text.length };
  }
  if (key.leftArrow || key.backspace) {
    const previous = graphemes.segment(text).containing(cursor - 1)?.index ?? 0;
    return {
      text: key.backspace ? text.slice(0, previous) + text.slice(cursor) : text,
      cursor: previous,
    };
  }
  if (key.rightArrow || key.delete) {
    const next = cursor + (graphemes.segment(text).containing(cursor)?.segment.length ?? 0);
    if (key.delete) {
      return { text: text.slice(0, cursor) + text.slice(next), cursor };
    }
    return { text, cursor: next };
  }
  if (key.ctrl || key.meta || key.super || key.return || key.escape || !input) {
    return draft;
  }
  return insert(draft, input);
}

export function PromptInput() {
  const { colors } = useTheme();
  const { isRawModeSupported } = useStdin();
  const { columns, rows } = useWindowSize();
  const [{ text, cursor }, setDraft] = useState<Draft>({ text: '', cursor: 0 });
  const options = { isActive: isRawModeSupported };

  useInput((input, key) => {
    if (key.eventType !== 'release') {
      setDraft((draft) => edit(draft, input, key));
    }
  }, options);
  usePaste((input) => {
    const line = input.replace(/[\r\n\t]+/gu, ' ');
    setDraft((draft) => insert(draft, line));
  }, options);

  const placeholder = columns < 32 ? 'Ask CodeYantram' : 'Ask CodeYantram to do anything';
  const display = text || placeholder;
  const current = graphemes.segment(display).containing(cursor)?.segment ?? ' ';

  // Reserve the cursor cell and keep nearby text visible on both sides of long drafts.
  const before = display.slice(0, cursor);
  const after = display.slice(cursor + current.length);
  const available = Math.max(0, columns - 2 - stringWidth(current));
  const leftWidth = Math.min(
    stringWidth(before),
    available - Math.min(stringWidth(after), Math.floor(available / 2)),
  );
  const foreground = text ? colors.text.primary : colors.input.placeholder;

  return (
    <Box backgroundColor={colors.input.background} paddingY={rows < 6 ? 0 : 1}>
      <Box flexShrink={0}>
        <Text bold color={colors.input.marker}>
          ›{' '}
        </Text>
        <Box width={leftWidth}>
          <Text color={foreground} wrap="truncate-start">
            {before}
          </Text>
        </Box>
        <Text color={foreground} inverse={isRawModeSupported}>
          {current}
        </Text>
      </Box>
      <Text color={foreground} wrap="truncate-end">
        {after}
      </Text>
    </Box>
  );
}
