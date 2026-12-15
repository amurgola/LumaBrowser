# SharingFirewall

`ui/shell/settings/sharing/SharingFirewall.js`

The firewall status badge and the elevated "Allow through firewall" button.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the `#gsShareFirewallRow` row in `index.html`. Its `firewall` object holds the note (the platform's advice once read), the status words and their class (`luma-badge ok`, `luma-badge warn`, `gs-row-help` or `gs-inline-error`, bound with `res-style`), and the button's words and busy state (`res-attr` disabled; the words sit in a span inside the button, since `res-attr` does not apply to an element that also has `res`). The button is `res-onclick="res.allow"`.

## Methods

- `install()` binds the row (and reads the status when the API offers the firewall calls), `refresh()`.
- `SharingFirewall.statusFor(s)`: `[text, className]`.

## Globals

Reads `window.sharingAPI` (injected).
