# PeerGpusHint

`core/llm-server/ui/js/setup-ui/defaults/PeerGpusHint.js`

The "Peer GPUs" row's caption: every GPU the attached peers offer, or a pointer to attach one.

## Methods

- `fill(api, write)` (best-effort: `write(text)` gets the words), `text(result)`.

## Globals

None.

## Changes (2026-11-22, framework refactor)

The Peer GPUs row moved to the Frameworks card; [RuntimesCard](../runtimes/RuntimesCard.md) fills it after each paint, only when `#peerGpusHint` is present (the frame of the framework that serves the default model).

## Changes (2026-12-13, ResonantJs view)

`fill` takes a `write` callback instead of the document; the `#peerGpusHint` span is gone, and [RuntimesCard](../runtimes/RuntimesCard.md) writes the words on the Peer GPUs row of the frame serving the default model.
