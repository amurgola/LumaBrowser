# DiskCard

`core/llm-server/ui/js/setup-ui/diagnostics/DiskCard.js`

The Server Info "Disks" card: each volume's free space, filesystem and a usage badge coloured by DiagnosticsText.

## Methods

A view on the card body through [DiagnosticsCardView](DiagnosticsCardView.md); the pill is the card head's ([CardHead](../CardHead.md)). A refresh sets fresh values, so unchanged rows keep their elements.

- `new DiskCard(doc)`; `render(disks)`; `DiskCard.volumeRow(volume, index)`. No volumes shows the list's empty state; a probe that found nothing shows its error.

## Globals

Reads the card's elements by id.
