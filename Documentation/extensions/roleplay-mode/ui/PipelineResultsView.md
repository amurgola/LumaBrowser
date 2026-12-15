# PipelineResultsView

`extensions/roleplay-mode/ui/PipelineResultsView.js`

The image pipeline test's results in a modal: how many steps produced a picture and the total time, then one cell per step with its picture (or why it failed), its name and its time.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `new PipelineResultsView(results, totalMs).open()`: shows `.rp-test-panel` in an [OverlayHost](OverlayHost.md); the Close button is `.rp-test-close`.
- `MARKUP`, `CELL`.
