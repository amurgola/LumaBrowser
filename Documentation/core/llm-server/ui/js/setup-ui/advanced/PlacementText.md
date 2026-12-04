# PlacementText

`core/llm-server/ui/js/setup-ui/advanced/PlacementText.js`

Text helpers of the placement canvas.

## Methods

- `gb(bytes)`: `n/a` for null (unknown is not 0), else `ByteFormatter.gb`; `shortName(name)` drops "NVIDIA GeForce ".

## Globals

None.

## Tags (2026-11-29)

- `tag(text, problem?)`: an escaped `.luma-tag`, or `.luma-badge.bad` for a problem the user acts on.
- `remoteTag(device)`: "remote", or the problem tag "offline" when `device.online === false`.
