import { stripVTControlCharacters } from 'node:util';

import { cleanup, render } from 'ink-testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import cli from '../../../packages/cli/package.json' with { type: 'json' };
import { App } from '../../../packages/cli/src/tui/app.js';

async function renderInteractiveApp() {
  const { stdin, stdout, lastFrame } = render(<App />);
  await vi.waitFor(() => expect(stdin.listenerCount('readable')).toBeGreaterThan(0));
  return { stdin, stdout, frame: () => stripVTControlCharacters(lastFrame() ?? '') };
}

describe('App', () => {
  afterEach(cleanup);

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
});
