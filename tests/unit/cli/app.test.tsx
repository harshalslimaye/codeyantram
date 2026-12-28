import { stripVTControlCharacters } from 'node:util';

import chalk from 'chalk';
import { cleanup, render } from 'ink-testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import cli from '../../../packages/cli/package.json' with { type: 'json' };
import { App } from '../../../packages/cli/src/tui/app.js';

const originalColorLevel = chalk.level;

function visibleLines(frame: string) {
  return stripVTControlCharacters(frame)
    .split('\n')
    .map((line) => line.trimEnd());
}

async function renderInteractiveApp() {
  const { stdin, stdout, lastFrame } = render(<App />);
  await vi.waitFor(() => expect(stdin.listenerCount('readable')).toBeGreaterThan(0));
  return { stdin, stdout, frame: () => stripVTControlCharacters(lastFrame() ?? '') };
}

describe('App', () => {
  afterEach(() => {
    cleanup();
    chalk.level = originalColorLevel;
  });

  it('leaves blank space between the workspace header and the prompt', () => {
    const { lastFrame } = render(<App />);
    const frame = stripVTControlCharacters(lastFrame() ?? '');

    expect(frame).toContain(`>_ CodeYantram (v${cli.version})`);
    expect(frame).toMatch(/What are we building today\?\s+› Ask CodeYantram to do anything/);
    expect(frame).toContain('Preview · ');
  });

  it.each([
    { columns: 136, rows: 34 },
    { columns: 32, rows: 12 },
    { columns: 28, rows: 16 },
    { columns: 80, rows: 6 },
  ])('fits the header, prompt and footer in $columns × $rows', async ({ columns, rows }) => {
    const { lastFrame, stdout } = render(<App />);
    await vi.waitFor(() => expect(stdout.listenerCount('resize')).toBeGreaterThan(0));

    Object.defineProperties(stdout, {
      columns: { value: columns },
      rows: { value: rows },
    });
    stdout.emit('resize');

    await vi.waitFor(() => {
      const lines = stripVTControlCharacters(lastFrame() ?? '').split('\n');
      expect(lines).toHaveLength(rows);
      expect(lines.slice(0, 2).join('')).toContain(`CodeYantram (v${cli.version})`);
      expect(lines.slice(-5).join('')).toContain('› Ask CodeYantram');
      expect(lines.slice(-2).join('')).toMatch(/Esc .*to exit/);
    });
  });

  it('edits a draft in place with arrows, Backspace and forward Delete', async () => {
    const { stdin, frame } = await renderInteractiveApp();

    stdin.write('cat');
    stdin.write('\u001B[D');
    stdin.write('r');
    await vi.waitFor(() => expect(frame()).toContain('› cart'));

    stdin.write('\u001B[3~');
    stdin.write('\u007F');
    stdin.write('\u001B[D');
    stdin.write('\u001B[C');
    stdin.write('n');
    await vi.waitFor(() => expect(frame()).toContain('› can'));
  });

  it('keeps the draft editable after Enter without posting a message', async () => {
    const { stdin, frame } = await renderInteractiveApp();

    stdin.write('draft');
    stdin.write('\r');
    stdin.write('!');
    await vi.waitFor(() => {
      expect(frame()).toContain('› draft!');
      expect(frame().match(/draft/g)).toHaveLength(1);
    });
  });

  it('pastes on one line and removes whole Unicode characters', async () => {
    const { stdin, frame } = await renderInteractiveApp();

    stdin.write('\u001B[200~test\n👍🏾\u001B[201~');
    await vi.waitFor(() => expect(frame()).toContain('› test 👍🏾'));
    stdin.write('\u007F');
    stdin.write('ok');
    await vi.waitFor(() => expect(frame()).toContain('› test ok'));
  });

  it('keeps the cursor in view and preserves the full draft when resized', async () => {
    const { stdin, stdout, frame } = await renderInteractiveApp();

    Object.defineProperty(stdout, 'columns', { value: 28, configurable: true });
    stdout.emit('resize');
    const draft = 'a long draft that is wider than the terminal';
    stdin.write(draft);
    await vi.waitFor(() => expect(frame()).toContain('than the terminal'));

    stdin.write('\u001B[H');
    stdin.write('Edit ');
    await vi.waitFor(() => expect(frame()).toContain('› Edit a long draft'));

    stdin.write('\u001B[F');
    stdin.write('.');
    Object.defineProperty(stdout, 'columns', { value: 80 });
    stdout.emit('resize');
    await vi.waitFor(() => expect(frame()).toContain(`› Edit ${draft}.`));
  });

  it('keeps listening for terminal input until Escape is pressed', async () => {
    const { stdin, frame } = await renderInteractiveApp();
    expect(frame()).toContain('to exit');

    stdin.write('\u001B');

    await vi.waitFor(() => expect(stdin.listenerCount('readable')).toBe(0));
  });

  it.each([1, 2, 3] as const)(
    'keeps the same content, line count and draft behavior at color level %i',
    async (colorLevel) => {
      chalk.level = 1;
      const terminal = render(<App />);
      const expected = visibleLines(terminal.lastFrame() ?? '');
      terminal.unmount();

      chalk.level = colorLevel;
      const { stdin, lastFrame } = render(<App />);
      expect(visibleLines(lastFrame() ?? '')).toEqual(expected);

      await vi.waitFor(() => expect(stdin.listenerCount('readable')).toBeGreaterThan(0));
      stdin.write('test');
      stdin.write('\u001B[D');
      stdin.write('s');
      await vi.waitFor(() => {
        const lines = visibleLines(lastFrame() ?? '');
        expect(lines).toHaveLength(expected.length);
        expect(lines.join('\n')).toContain('› tesst');
      });
    },
  );

  it('paints the canvas and prompt with distinct truecolor backgrounds', () => {
    chalk.level = 3;
    const { lastFrame } = render(<App />);
    const frame = lastFrame() ?? '';
    const lines = frame.split('\n');
    const canvas = '\u001B[48;2;20;20;19m';
    const prompt = '\u001B[48;2;43;42;39m';
    const promptLine = lines.find((line) => line.includes('›'));

    expect(lines[0]).toContain(canvas);
    expect(lines.at(-1)).toContain(canvas);
    expect(promptLine).toContain(prompt);
    expect(promptLine).toContain('\u001B[7m');
    expect(frame).not.toContain('\u001B[2m');
  });

  it.each([1, 2] as const)(
    'uses ANSI accents and inherits backgrounds at level %i',
    (colorLevel) => {
      chalk.level = colorLevel;
      const { lastFrame } = render(<App />);
      const frame = lastFrame() ?? '';

      expect(frame).toContain('\u001B[35m');
      expect(frame).toContain('\u001B[33m');
      expect(frame).toContain('\u001B[7m');
      // eslint-disable-next-line no-control-regex -- Reject explicit backgrounds and extended colors.
      expect(frame).not.toMatch(/\u001B\[(?:38;|48;|4[0-9]m|10[0-7]m)/);
    },
  );
});
