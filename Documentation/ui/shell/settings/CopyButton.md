# CopyButton

`ui/shell/settings/CopyButton.js`

Copies a value and flashes the button label (third use of the pattern, extracted).

## Methods

- `CopyButton.flash(state, prop, text, flashLabel)`: for a button a view draws; its bound label `state[prop]` shows the flash. Used by the API URL row ([ApiPortSetting](general/ApiPortSetting.md), `copyLabel`), the local provider card ([ManagedProviderCard](providers/ManagedProviderCard.md), `endpointCopyLabel` / `modelCopyLabel`), API keys and sharing users.

## Globals

Clipboard via the shared Clipboard class.
