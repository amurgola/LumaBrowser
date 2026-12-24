# ImageModal

`core/llm-server/ui/js/image-setup/ImageModal.js`

Base for the Image Setup's own modals: a ResonantJs view drawn in an overlay closed by Escape, the surround or any button calling the `close` handler, with an error line bound to the `error` variable. One modal may open another over itself (the LoRA dialog opens Browse CivitAI); Escape then closes only the top one (the last `.img-modal-wrap` in the document).

## Methods

- `show({ markup, templates, state, handlers, transforms })`: mounts a [ResonantView](../resonant/ResonantView.md) on a host appended to `document.body`; the markup is the dialog inside the `.luma-modal-overlay.img-modal-wrap` overlay, `state` gets an `error` variable beside its own, `handlers` get `close` and `backdrop` beside their own. Returns the view, also at `modal.view`; `modal.wrap` is the overlay element.
- `close()` (idempotent; unmounts the view and drops the keydown listener), `isOpen()`, `setError(message)` (writes `error`), `settled()` (the view's).
- `ImageModal.errorLine(classes, tag = 'span')`: the `.img-modal-err` line every modal draws, red (`bad`) while `error` holds a message.

## Globals

Adds a document keydown listener while open.

## Notes

Bug M28 (kept fixed): Escape closes both modals and the listener does not outlive them.

## Changes (2026-12-14, structured rows)

The older HTML-string path of `show` and `resetButton` are gone; [DrafterModal](../setup-ui/models/DrafterModal.md) is a view now.

## Changes (2026-12-24)

Browse CivitAI is no longer built on this class (it is a
[ModelBrowserWindow](../model-browser/ModelBrowserWindow.md)). `_isTopmost()` asks
[ModalStack](../modal/ModalStack.md), which counts both kinds of overlay, so Escape still closes one at a time when
the LoRA dialog has a CivitAI window over it.
