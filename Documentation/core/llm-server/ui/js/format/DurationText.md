# DurationText

`core/llm-server/ui/js/format/DurationText.js`

How long something took, the same on every surface.

- `elapsed(ms)`: whole seconds, for something still running: `8s`, `1m 05s`. An unknown value reads `0s`.
- `precise(ms)`: for a finished step in a log: `850ms`, `4.3s`, `1m 05s`; `''` when it is not known.
