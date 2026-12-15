# MemoryCard

`core/llm-server/ui/js/setup-ui/diagnostics/MemoryCard.js`

The Server Info "Memory" card: installed, used and free RAM, plus the DIMM modules when the host reports them (or why not).

## Methods

A view on the card body through [DiagnosticsCardView](DiagnosticsCardView.md); the pill is the card head's ([CardHead](../CardHead.md)). A refresh sets fresh values, so unchanged rows keep their elements.

- `new MemoryCard(doc)`; `render(mem)`; `MemoryCard.values(mem)`; `MemoryCard.pillText(mem)`: total RAM with the fastest module speed. The modules block (`.mem-modules`) is a list of kinds `title`, `reason` and `module`.

## Globals

Reads the card's elements by id.
