# ApiSecurityCard

`core/llm-server/ui/js/setup-ui/diagnostics/ApiSecurityCard.js`

The Server Info "API Security" card: whether the local LLM and Image servers are gated by a Bearer key right now.

## Methods

A view on the card body through [DiagnosticsCardView](DiagnosticsCardView.md); the pill is the card head's ([CardHead](../CardHead.md)). A refresh sets fresh values, so unchanged rows keep their elements.

- `new ApiSecurityCard(doc)`; `render(apiSecurity)`: soft-fails ("n/a") without a getter and shows a read error on the card's error line; `ApiSecurityCard.view(cfg)`: `{ pillTone, pillText, mode, keyCount }` (the markup has one fixed sentence per mode plus the key count).

## Globals

Reads the card's elements by id.
