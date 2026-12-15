# OverlayHost

`extensions/roleplay-mode/ui/OverlayHost.js`

A modal overlay (`.luma-modal-overlay`) holding one roleplay view: one open at a time per kind, closed by a click on the backdrop or by the view, and hidden by the chat page when the tab flips to Setup (`data-cm-overlay`).

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `new OverlayHost(overlayClass, doc)`.
- `open(view)`: closes any open overlay of the same class, then mounts the view inside a new overlay on the body.
- `backdrop(event)`: closes on a click on the backdrop itself.
- `close()`: unmounts the view and removes the overlay.
