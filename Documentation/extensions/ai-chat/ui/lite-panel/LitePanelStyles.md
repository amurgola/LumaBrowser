# LitePanelStyles

`extensions/ai-chat/ui/lite-panel/LitePanelStyles.js`

The side panel's own style block (approval and takeover cards, header
controls, the toolbar state dot, and for background tasks the running line
`.ai-lite-jobs`, the artifact cards `.ai-lite-artifacts` / `button.ai-lite-artifact`
and the results line `.ai-lite-task-notice`), on tokens.css per the
[design system](../../../../ui/DesignSystem.md): header controls share a 28px
height (the model select adds only its size and fill to the app's shared select look), the tools popover is a level 2 surface, and approval/takeover cards
are a raised neutral fill with one primary button (no accent frame).
`.ai-lite-contents` is `display: contents`: the boxes the panel view's lists draw into
(the thread, a message with its artifacts) leave the layout to their rows. The rest
of the panel is styled by `ui/shell/css/ai-chat-panel.css`.

## Methods

- `LitePanelStyles.install(doc = document)`: appends `<style id="ai-lite-panel-style">`
  with `RULES` once.
