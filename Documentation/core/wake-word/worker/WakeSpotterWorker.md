# WakeSpotterWorker

`core/wake-word/worker/WakeSpotterWorker.js`

Entry script of the wake word utilityProcess: wires the parent message port
([RamPinMessagePort](../../shared/runtime/rampin/RamPinMessagePort.md)) to a
[WakeSpotterSession](WakeSpotterSession.md), where the protocol is documented. Loading the file starts the worker, so
only fork it ([WakeSpotterBackend](../WakeSpotterBackend.md) does).

## Methods

- `WakeSpotterWorker.main()` runs on load; exits with 1 when there is no parent port.
