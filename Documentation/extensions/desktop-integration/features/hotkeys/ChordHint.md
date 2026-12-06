# ChordHint

`extensions/desktop-integration/features/hotkeys/ChordHint.js`

The shortcut hint. While the user holds exactly the modifiers some bindings
share (Ctrl+Alt+Shift with the defaults) for `HOLD_MS` (320 ms, so a quick
chord never flashes it), [HotkeysFeature](HotkeysFeature.md) peeks the keys
they can press next on the activity overlay
([ActivityOverlay](../../shared/ActivityOverlay.md) `peek`), with the ring in
its armed mode (a flare, then a pulse). Releasing or changing the modifiers
unpeeks. A fired shortcut (`suppress()`) hides it and keeps it away until the
modifiers are released, so the action's own island takes over.

Electron has no global key-up event, so key state is polled: the modifier
virtual keys through the platform backend's `heldModifiers()` (GetAsyncKeyState
on Windows, CGEventSource flags on macOS, XQueryKeymap on Linux X11, and on
Wayland the [X11 bridge](X11Bridge.md)'s report of the same map through
XWayland; without the bridge the hint is off there) every `POLL_MS` (40 ms), and
only while the feature runs with `shortcutHints` and `overlayIsland` on. The
timer is `unref`'d. `running` says whether the poll is on.

## Methods

- `new ChordHint({ held, groups, onShow, onHide, onPoll?, onArm?, onDisarm?, now?, setInterval?, clearInterval? })`:
  `held()` -> virtual-key codes down now; `groups()` -> `{ 'Ctrl+Alt+Shift': [entry] }`;
  `onShow(modifiers, entries)`, `onHide()`; `onPoll()` runs on every poll while
  the hint is up (the [HintTarget](HintTarget.md) window pick). `onArm(combo)`
  fires on the first poll of a combo that has keys (not while suppressed), before
  the `HOLD_MS` wait, and `onDisarm()` when it is released or replaced or the poll
  stops, shown or not, so slow work (the KDE window watch) can start early.
  `stop()` disarms too.
- `start()`, `stop()` (hides), `suppress()`, `tick()` (one poll), `shown`.
- `ChordHint.comboOf(codes)`: `[0x11, 0x12, 0x10]` -> `Ctrl+Alt+Shift`
  (Win keys are `Super`).
- `ChordHint.split(accelerator)`: `Ctrl+Alt+Shift+R` -> `{ modifiers, key }`;
  `CommandOrControl` counts as Ctrl, `Plus` shows as `+`; null without
  modifiers or with one the poll cannot see (AltGr, Command).
