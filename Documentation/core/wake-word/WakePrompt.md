# WakePrompt

`core/wake-word/WakePrompt.js`

The words the wake assistant is given: who it is, how to help someone who is talking from across the room, and, per
turn, what is in front on their screen.

## Methods

- `WakePrompt.system({ canLook? })`: the `<wake_assistant>` and `<how_to_help>` blocks. Look facts up with the web
  tools first; do things with the tool that does them (a smart home appears as tools), and when a device is not
  found ask the service what exists before trying other arguments; show the user a page with `create_tab`, which
  stays open, and never claim something is open in the working tab, which closes with the turn; read mis-heard
  words as the most plausible request; ask out loud before buying, sending or deleting; one short question when a
  detail is missing; say only what a tool result showed. With `canLook`, an eighth rule: call `look_at_screen` when
  the answer is on the screen and not in the window title.
- `WakePrompt.screen(screen)`: the `<on_screen>` block for `{ window: { title, app }, tab: { title, url } }` from
  [WakeScreenContext](WakeScreenContext.md), so "this game" or "this page" has a meaning. Null when nothing is known.

Titles, program names and addresses have `<`, `>` and `&` escaped, so a page title cannot close the block.

## Why the page and honesty rules

The first real session (2026-12-25) asked for a video to be found. The model navigated its working tab, which the
run closes when the turn ends, and said the page was open. It also called a smart home tool three times with guessed
arguments when the home simply exposed no lights. The rules name both.
