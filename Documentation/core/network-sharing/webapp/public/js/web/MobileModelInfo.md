# MobileModelInfo

`core/network-sharing/webapp/public/js/web/MobileModelInfo.js`

Phone-only behaviour: `web-overrides.css` restyles the chat's model pill
(`.cm-model-pill`, the gear panel's model row) as an "Info" button; a remote device cannot
change the host's model, so a tap shows what the host runs instead of the picker.
It is the chat's `modelInfo` collaborator ([ChatMode](../../../../../llm-server/ui/js/chat/ChatMode.md)):
[GearPanel](../../../../../llm-server/ui/js/chat/composer/GearPanel.md)'s model row asks it first and hands it
the model's label from the chat's own state, so nothing is read from the pill.

## Methods

- `new MobileModelInfo({ api, win })`.
- `takesPill()`: true when `matchMedia('(max-width: 760px)')` matches.
- `show(modelLabel)`: shows `MobileModelInfo.message(model, host)` (model is the label, else `Unknown`; host from
  `api.getHostName()`, else `LumaBrowser`) through `win.LumaModal.alert(text, { title: 'Connection info' })`,
  else `win.alert`.

## Globals

Reads `window.matchMedia`, `window.LumaModal`, `window.alert` (through `win`).
