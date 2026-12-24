# ChatModals

`core/llm-server/ui/js/chat/common/ChatModals.js`

The chat's themed (cm-modal) confirm, alert and rename dialogs, used instead of
Electron's unstyled native dialogs and its missing prompt. Escape and the
backdrop cancel, Enter accepts, the OK button (or the input) takes focus.

Each dialog is a ResonantView on its `.cm-modal-back` host: the message, the
buttons (the OK button's tone) and the prompt's input value are bound; the
backdrop click and the keys are its handlers.

## Methods

- `ChatModals.confirm(host, message, { danger, confirmLabel, cancelLabel }?)`
  resolves a boolean.
- `ChatModals.alert(host, message)` one OK button; resolves when it closes (the
  sidebar's report of conversations a group delete could not remove).
- `ChatModals.prompt(host, title, initial)` resolves the trimmed text, or `null`
  on cancel or an empty value.

## Changes (2026-12-24)

`ChatModals.form(host, title, fields, { okLabel })`: a titled form of text fields (`{ id, label, value, placeholder,
multiline, required }`), resolving `{ id: trimmed text }` on Save or null when cancelled. Save with a required field
blank marks the field (`is-missing`) and keeps the form open (`KEEP_OPEN`, the value an `okValue` answers to stay
open). Enter accepts, except inside a multi-line field, where it starts a new line.
