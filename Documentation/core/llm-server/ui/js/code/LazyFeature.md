# LazyFeature

`core/llm-server/ui/js/code/LazyFeature.js`

A part of the Code surface that is fetched and built the first time it is
used (quick open, find in files, the bottom panel, the preview), so opening
the surface costs no more than its editor.

## Methods

- `new LazyFeature(load, build)`: `load()` answers the module as `import()`
  gives it; `build(Class)` makes the feature from the module's default export.
- `get()`: a promise for the feature; the first call loads and builds it, and
  every caller shares that one load.
- `loaded`: the feature once built, `null` before. Callers that only have
  something to tell a feature that exists (`if (panel.loaded) ...`) read this
  and never cause a load.
