# BudgetCard

`core/llm-server/ui/js/setup-ui/diagnostics/BudgetCard.js`

The Server Info "Model budget" card: the RAM and VRAM the launch planner may spend after reserves, per adapter, with an explanation when no adapter reports VRAM.

## Methods

A view on the card body through [DiagnosticsCardView](DiagnosticsCardView.md); the pill is the card head's ([CardHead](../CardHead.md)). A refresh sets fresh values, so unchanged rows keep their elements.

- `new BudgetCard(doc)`; `render(budget)`; `BudgetCard.pillText(ram, vram)`. The per-adapter lines are a list inside `.budget-perline`; the markup switches on whether any adapter reports VRAM.

## Globals

Reads the card's elements by id.
