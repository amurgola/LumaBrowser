# WakeScreenContext

`core/wake-word/WakeScreenContext.js`

What is in front on the user's screen when they speak to the wake assistant: LumaBrowser's own tab while one of its
windows has the keyboard, otherwise the desktop's front window.

## Methods

- `WakeScreenContext.useScreenshot(capture)` sets who can take a picture of the front window: `capture()` resolves
  `{ png: Buffer }` or null; null takes it away. `canCapture()` says whether anyone is set, and `capture()` resolves
  the picture or null and never throws. [WakeScreenTool](WakeScreenTool.md) uses it.
- `WakeScreenContext.useFrontWindow(lookup)` sets who can see the desktop: `lookup()` resolves `{ title, app }` or
  null. The last one set is asked; null takes it away. The Desktop Integration add-on sets it
  ([DesktopIntegrationExtension](../../extensions/desktop-integration/DesktopIntegrationExtension.md)).
- `new WakeScreenContext({ lumaInFront?, activeTab?, timeoutMs? })`.
- `read()` resolves `{ window, tab }`; at most one of them is set. Never rejects.
- Static: `LOOKUP_TIMEOUT_MS` (1500).

## Why

- The lookup is process-wide, like the chat mode registry, because add-ons activate before or after the window that
  builds the context.
- A lookup that hangs, throws or finds no title reads as nothing known, so it cannot hold the spoken answer back for
  longer than the timeout.
