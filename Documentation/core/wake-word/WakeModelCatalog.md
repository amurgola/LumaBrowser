# WakeModelCatalog

`core/wake-word/WakeModelCatalog.js`

The one keyword spotting model behind the wake word: a sherpa-onnx archive (Zipformer 3M, Chinese and English) that
hears a phrase from its phonemes, so no phrase needs training. Extends
[MediaModelCatalog](../media-shared/MediaModelCatalog.md) and has the shape of the speech-to-text catalog, so
[SttModelInstaller](../whisper-server/service/SttModelInstaller.md) can fetch and unpack it.

## Methods

- `model()` returns the entry `{ id, engine: 'sherpa', archive, name, sizeBytes, files }`; `files` names the
  encoder, decoder, joiner and tokens inside the unpacked archive.
- `downloadUrl(entry)` is `BASE_URL/<archive>` (the sherpa-onnx `kws-models` release on GitHub).
- `list()`, `getById(id)` and `fingerprint()` come from the base class.
- Statics: `BASE_URL`, `MODEL_ID` (`kws-zipformer-zh-en-3m`), `ENTRIES`.

## Why

The archive holds two exports. The entry uses the chunk-16 graphs: 320 ms of latency, and the more accurate of the
two. The archive is listed as 32 MB.
