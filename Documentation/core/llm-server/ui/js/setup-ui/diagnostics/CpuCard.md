# CpuCard

`core/llm-server/ui/js/setup-ui/diagnostics/CpuCard.js`

The Server Info "CPU" card: model, logical cores and base clock.

## Methods

A view on the card body through [DiagnosticsCardView](DiagnosticsCardView.md); the pill is the card head's ([CardHead](../CardHead.md)). A refresh sets fresh values, so unchanged rows keep their elements.

- `new CpuCard(doc)`; `render(cpu)`; `CpuCard.rows(cpu)`: the key and value lines (`setupKv` from [SetupTemplates](../SetupTemplates.md)).

## Globals

Reads the card's elements by id.
