# AssistantOffNote

`extensions/personal-hub/ui/widgets/AssistantOffNote.js` (ES module)

What an assistant view shows, and all it shows, while the focus assistant is off: one quiet sentence saying so and what would be here, and one quiet button, `Assistant settings`, that opens the assistant's settings where it is turned on. The same look everywhere it appears: the focus page, the work log, the digest widget, the task detail, the board's Waiting on overlay and a person's replies section.

## Markup

`div.hub-off[role=status]` holding `p.hub-off-text` and `button.hub-btn.hub-off-open`, drawn through ResonantJs. Styled by [HubWidgetStyles](HubWidgetStyles.md) (`.hub-off`, `.hub-off-text`), keyboard reachable with the widget focus ring.

## Methods (static)

- `ACTION` = `'Assistant settings'`.
- `TEMPLATE`: the note as a row template for a view, drawn from an entry `{ key, offText }` (a list of zero or one, so the note is there only while the assistant is off); its button calls the view's `openAssistantSettings` handler. Used by [HubDigestWidget](HubDigestWidget.md) and [WaitingOnPanel](WaitingOnPanel.md).
- `element(text, openSettings)` -> the `.hub-off` element with a small view of its own inside, for a surface still drawn by hand (the focus page, the work log, the task detail, a person's replies); `openSettings()` runs on the button.
- `opener(host, doc)` -> a function opening [HubSettingsPanel](HubSettingsPanel.md) on its `assistant` pane in that document.

Listed in the manifest's `dashboard.assets`.
