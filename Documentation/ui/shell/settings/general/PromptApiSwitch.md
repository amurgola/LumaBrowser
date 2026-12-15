# PromptApiSwitch

`ui/shell/settings/general/PromptApiSwitch.js`

The Settings switch "Let web pages use your local model" (`#gsPromptApiEnabled`,
Privacy & permissions, "Local model for web pages"): when on, pages that call the
browser's built-in AI (the Prompt API) are answered by the user's default chat
model ([PromptApiService](../../../../core/prompt-api/PromptApiService.md)). Off
by default. Built and loaded by [GeneralSettings](GeneralSettings.md).

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the row `#gsPromptApiRow` in `index.html`, mounted by the constructor: the box is bound two-way to `enabled` and saves through [SettingToggle](SettingToggle.md) `handler`.

## Methods

- `new PromptApiSwitch({ feedback })`.
- `install()` (the row is bound by the constructor); a change saves through
  `setPromptApiEnabled`, reloading the state after it.
- `load()` reads `getPromptApiStatus()` (`{ enabled, running }`) and applies it;
  does nothing when the element or the API is missing, and leaves the switch as
  it is when the call fails.
- `apply(status)` checks the box when `status.enabled`.

## Globals

Reads `window.electronAPI.getPromptApiStatus`, `setPromptApiEnabled`
(`core.promptApi.getStatus`, `core.promptApi.setEnabled`).
