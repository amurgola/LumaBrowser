# CudaCard

`core/llm-server/ui/js/setup-ui/diagnostics/CudaCard.js`

The Server Info "CUDA" card: the CUDA version and each NVIDIA device from nvidia-smi, or why CUDA was not detected, with the nvidia-smi PATH hint.

## Methods

A view on the card body through [DiagnosticsCardView](DiagnosticsCardView.md); the pill is the card head's ([CardHead](../CardHead.md)). A refresh sets fresh values, so unchanged rows keep their elements.

- `new CudaCard(doc, hostFixes)`; `render(cuda)`; `CudaCard.entries(cuda)`: one list of kinds `pathHint` ([PathHintBanner](PathHintBanner.md)), `missing` and `item` ([DiagnosticsTemplates](DiagnosticsTemplates.md)). The hint's buttons call the view's `fixPath`, `copyCommand` and `dismissHint` handlers, which hand the live entry to [HostFixActions](HostFixActions.md).

## Globals

Reads the card's elements by id.
