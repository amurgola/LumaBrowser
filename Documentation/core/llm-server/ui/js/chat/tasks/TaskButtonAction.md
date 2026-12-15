# TaskButtonAction

`core/llm-server/ui/js/chat/tasks/TaskButtonAction.js`

Runs a host call from a button entry of a task or trigger view: the button is
busy while the call runs, and a refusal shows the reason on the button. It
works on the reactive entry, so the view redraws only that button.

## Methods

- `TaskButtonAction.run(button, call, { fallback, restore?, keepEnabled?, plainText?, onSuccess? })`:
  resolves the result, or null on failure. A failure shows an x icon (none
  with `plainText`) and the reason, and puts the face back after `RESTORE_MS`
  (2.5 s) when `restore` is set.
- `TaskButtonAction.flash(button, icon, text)`: shows a face for `FLASH_MS`
  (1.5 s), then puts the old one back.
