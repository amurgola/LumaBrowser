# TerminalView

`ui/terminal/TerminalView.js`

One terminal on screen: an xterm.js terminal fitted to its container and wired to a session through a transport. The
terminal tab's page and the window's dock both use it; each brings its own transport and its own xterm classes.

- **Joining.** The screen so far is replayed, then output follows live. Output that arrives before the join reply
  waits behind the replay.
- **Flow.** Each drawn chunk is acknowledged, which is what lets the host pause a shell that outruns the view.
- **Exit.** The view says the process exited; Enter starts it again (same profile, same folder).
- **Keys.** Ctrl+C copies when text is selected and interrupts otherwise; Ctrl+Shift+C always copies; Ctrl+V and
  Ctrl+Shift+V are left to the browser, whose paste xterm turns into input.
- **Look.** `TerminalView.PALETTES` has a `dark` and a `light` palette, picked by the app's theme, which every page
  hears as `prefers-color-scheme`. Switching the theme re-themes an open terminal at once; `dispose()` stops listening.
  The named slots are the app's tokens (`tokens.css`: `--bg-root`, `--text-primary`, `--accent`, `--accent-2`, the
  status colours) and the luma CLI's palette of the same theme (`cli/lib/tui/theme/ThemePalettes.js`: info, muted,
  selectedBg), and a test holds each palette to them.
- **Light palette.** Programs print white and bright colours as text, so there "white" is a dark grey and "bright" is
  a deeper step. `MINIMUM_CONTRAST` gives the light theme xterm's contrast floor (4.5): colours no palette covers (256
  colours, true colour, text on a coloured bar) are deepened when they would be unreadable. The dark theme has none.
- **Host surface.** `settings.background()` answers the colour of the surface around the terminal and replaces only the
  background, so the dock's terminal sits flush on the dock. It is asked again when the theme changes.

Transport: `{ attach(size), restart(size), input(data), resize(cols, rows), ack(chars), onEvent(listener) }`.

## Methods

- `new TerminalView(container, { xterm: { Terminal, FitAddon }, transport, settings, hooks })`; hooks `onSession`,
  `onExit`, `onClosed`.
- `start()`, `focus()`, `dispose()`.

A session with `failedToStart` shows "The shell could not be started. Press Enter to try again." instead of an exit code.

## Changes (2026-12-24)

The dark palette's `green` follows the calmer `--success` token (`#6ec49c`), and `brightGreen` is its lighter step (`#9bd9ba`).

## Changes (2026-12-25)

The terminal follows the app's light theme: `PALETTE` became `PALETTES.dark` and `PALETTES.light`, and
`settings.background` is a function instead of a colour.
