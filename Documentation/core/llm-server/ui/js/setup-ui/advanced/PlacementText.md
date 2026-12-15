# PlacementText

`core/llm-server/ui/js/setup-ui/advanced/PlacementText.js`

Text helpers of the placement canvas.

## Methods

- `gb(bytes)`: `n/a` for null (unknown is not 0), else `ByteFormatter.gb`; `shortName(name)` drops "NVIDIA GeForce ".
- `part(text, kind?)`: one piece of a line the `advPart` template draws (plain, `meta`, `strong`, `offload`, ...).
- `keyed(parts)`: gives a list of parts row keys.

## Globals

None.

## Tags (2026-11-29)

- `tag(text, problem?)`: a `tag` part (`.luma-tag`), or a `problem` part (`.luma-badge.bad`) the user acts on.
- `remoteTag(device)`: "remote", or the problem tag "offline" when `device.online === false`.

Since 2026-12-13 these return data parts, not HTML: text is set as text, so nothing needs escaping.
