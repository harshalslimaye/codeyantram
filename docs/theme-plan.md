# CLI theme plan

Use a warm charcoal palette influenced by [Anthropic’s published brand colors](https://github.com/anthropics/skills/blob/main/skills/brand-guidelines/SKILL.md)
as CodeYantram’s first theme, named `terracotta`. Keep the terminal’s own colors available
as a fallback. The first milestone only changes the appearance of the welcome screen, prompt,
and footer.

## Color decisions

Use 4.5:1 as the design target for normal text and 3:1 for a focus indicator against its
surroundings. These are contrast ratios calculated from the supplied sRGB values. Test the
pairs that the UI actually renders, including the background behind the cursor.

| Role              | Decision                                            | Reason                                                             |
| ----------------- | --------------------------------------------------- | ------------------------------------------------------------------ |
| Body text         | Use ivory `#FAF9F5` for prompts, replies, and files | 17.50:1 on the canvas and 13.62:1 on the prompt strip              |
| Brand             | Use clay `#D97757` for the logo and speaker label   | 5.90:1 on the canvas. Use `#EEA489` for highlighted text           |
| Muted text        | Use warm gray `#A19F95`                             | 6.94:1 on the canvas and 5.41:1 on the prompt strip                |
| Decorative border | Use `#49473F` for dividers                          | 1.98:1 on the canvas. Use a visible marker and `#EEA489` for focus |

Use accent colors on short labels, markers, and diff lines. Use a softened olive accent for
the preview label. A long assistant answer should read like normal text, with the speaker
identifiable at a glance.
Avoid applying Ink’s `dimColor` on top of a muted color.

## Architecture

Follow NightCode’s [theme registry](https://github.com/code-with-antonio/nightcode/blob/255883f130d350541e806f2431e7df32369f24bf/packages/cli/src/theme.ts)
and [React provider](https://github.com/code-with-antonio/nightcode/blob/255883f130d350541e806f2431e7df32369f24bf/packages/cli/src/providers/theme/index.tsx)
pattern. Keep the implementation in the Ink client. Core and server stay independent of the UI.

### First milestone — themed welcome screen

| Path under `packages/cli/src/tui/` | Responsibility                                                            |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `theme/types.ts`                   | Readonly `Theme` with a stable `id`, display `name`, and grouped `colors` |
| `theme/themes/terracotta.ts`       | Named palette and the semantic roles below                                |
| `theme/registry.ts`                | Built-in themes keyed by ID and the default ID, `terracotta`              |
| `theme/resolve-theme.ts`           | Resolve a requested theme using Chalk's color level                       |
| `context/theme-provider.tsx`       | Export `ThemeProvider` and `useTheme()` around a private `ThemeContext`   |

Define each hex value once and check each theme with `as const satisfies Theme`. Require every
color role, allowing `undefined` to inherit a terminal default. A single sage color can supply
both success and added lines while keeping those roles independently configurable.

Keep `App` as the entry point for Ink and the existing render tests. Have it mount
`ThemeProvider` around a `ThemedRoot` component in `app.tsx`. Move the existing full-height
layout into that component and apply `colors.background` to its outer `Box`. Resolve the
theme using `chalk.level` in the provider. Both `ThemedRoot` and `PromptInput` import and
call `useTheme()` from `context/theme-provider.tsx` directly. The hook exposes the resolved
`currentTheme` and its `colors` and reports a clear error outside the provider. Keep the
provider mounted across theme changes so drafts, cursor position, and scroll state survive.

```tsx
const { colors } = useTheme();

return (
  <Box backgroundColor={colors.input.background}>
    <Text color={colors.input.marker}>{'› '}</Text>
    <Text color={colors.input.placeholder}>{placeholder}</Text>
  </Box>
);
```

The example shows the empty prompt’s colors. Keep the current editing and cursor logic.

| UI element                          | Role                | Terracotta value  |
| ----------------------------------- | ------------------- | ----------------- |
| Full alternate screen               | `background`        | `#141413`         |
| Logo marker                         | `brand.primary`     | `#D97757`         |
| Welcome question                    | `brand.highlight`   | `#EEA489`         |
| App name and draft                  | `text.primary`      | `#FAF9F5`         |
| Working directory in both locations | `text.secondary`    | `#B0AEA5`         |
| Version, separator, exit hint       | `text.muted`        | `#A19F95`         |
| Prompt strip                        | `input.background`  | Surface `#2B2A27` |
| Prompt chevron                      | `input.marker`      | Brand highlight   |
| Placeholder                         | `input.placeholder` | Muted text        |
| Preview label                       | `status.preview`    | Olive `#A6B58B`   |

Paint the whole alternate screen for Terracotta so the background behind the text is known.
Keep the current inverse cursor on the active grapheme, including the space at the end of a
draft. Preserve prompt measurements, wrapping, compact breakpoints, and keyboard handling.

### Terminal behavior

CodeYantram requires an interactive terminal with ANSI styling enabled. The prompt uses
Ink’s inverse styling for its cursor. Use Chalk’s color level to resolve the theme.

- **Truecolor (`chalk.level === 3`)** — Use the requested registered theme, defaulting to
  Terracotta.
- **Terminal (`chalk.level < 3`)** — Inherit the terminal’s foreground and background and use
  named ANSI colors sparingly for accents. At levels 1 and 2, Chalk supports 16 and 256 colors
  respectively. Level 0 also resolves to Terminal, but ANSI styling is unavailable at that level.

Treat Terminal as an automatic rendering fallback. Never overwrite a saved theme because
the current terminal has fewer colors.

### Second milestone — live preview and saved preferences

Add `components/theme-picker.tsx` when slash commands and additional themes arrive. Follow
NightCode’s [searchable picker](https://github.com/code-with-antonio/nightcode/blob/255883f130d350541e806f2431e7df32369f24bf/packages/cli/src/components/dialogs/theme-dialog.tsx)
with separate preview and confirmation actions.

1. Load a validated theme ID from user preferences at startup. Fall back to Terracotta if
   the preference is missing, invalid, or unknown. Keep preference I/O outside React.
2. Open `/theme` on the active choice. While the picker owns keyboard input, suspend draft
   editing and the global Escape handler.
3. Filter by display name and preview the highlighted theme in memory. The provider resolves
   the preview ID ahead of the committed ID. Every consumer updates through `useTheme()`.
4. Enter commits the highlighted ID, clears the preview, and saves the choice once. Preserve
   unrelated preferences. If saving fails, keep the session choice and show a nonfatal warning.
5. Escape or dismissal clears the preview without writing to disk. Restore prompt focus.

Use `selection.background` (`#D97757`) and `selection.foreground` (`#141413`) together for
the highlighted row. Use a chevron and `focus` (`#EEA489`) on the surrounding dark surface.
Mark the committed theme separately so the user can distinguish it from the preview.

## Add roles with the features that use them

- **Chat** — Use `agent.label` for the terracotta speaker name and `text.primary` for both
  message bodies. Reserve muted text for supporting details such as elapsed time. Introduce
  code and link styles alongside the Markdown renderer.
- **Tools** — Keep the proposed read, write, search, execute, and web colors on the action
  names. Use the generic tool color for other actions. Render paths and commands in readable
  text. Show the outcome separately, for example `Read  src/app.ts  ✓ Done`.
- **Diffs and approvals** — Pair added and removed colors with literal `+` and `-` prefixes.
  Use `#34322E` for a raised approval panel, `#E3A66F` for its heading, and primary text for
  the proposed action. Mark the selected choice with a chevron. Keep the permission decision
  entirely in the existing permission flow when implemented.
- **Modes** — Once the available modes are defined, display their names alongside color.
  Keep the proposed ask, build, and yolo mappings provisional until then.

## Verification

- Add Vitest cases in `tests/unit/cli/theme.test.ts` for color level selection and
  the contrast of each supported foreground/background pair. Compare unrounded ratios.
- Extend `tests/unit/cli/app.test.tsx` to render each theme. Check that the visible words,
  line count, and draft editing behavior stay the same across themes. Retain the existing
  compact, resize, paste, and Unicode cases.
- For the picker, verify that previewing changes the screen without writing preferences,
  Enter saves once, and Escape restores the original theme without exiting the CLI. Check
  that the draft and cursor survive both paths. Cover unknown IDs and failed saves.
- Check truecolor and Terminal frames before stripping escape sequences. Confirm the canvas
  and prompt use distinct backgrounds with Terracotta and inherit the terminal background
  with Terminal.
- Try a light and dark terminal profile with ANSI styling enabled. Verify the inverse cursor
  at the start, middle, and end of a long draft and after a resize.
- Run `npm run typecheck`, `npm run lint`, `npm run format:check`, and
  `npx vitest run tests/unit/cli` on Node.js 24.
