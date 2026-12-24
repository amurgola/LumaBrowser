# ModalStack

`core/llm-server/ui/js/modal/ModalStack.js`

Which of the page's stacked modals is on top. The Image Setup dialogs ([ImageModal](../image-setup/ImageModal.md),
`.img-modal-wrap`) and the model browser windows
([ModelBrowserWindow](../model-browser/ModelBrowserWindow.md), `.ms-overlay`) may be open over one another (the LoRA
dialog opens Browse CivitAI), and Escape belongs to the top one only.

- `ModalStack.isTopmost(overlay)`: whether it is the last shown overlay of either kind in the page. A hidden one (a
  minimised or closed window) does not count; with none counted the answer is true.
- `ModalStack.raise(overlay)`: moves it to the end of the page, which is the top of the stack.
