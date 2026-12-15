# EditorFeatures

`core/llm-server/ui/js/editor/EditorFeatures.js`

The app's own editor features by name, and the list a [TextEditor](TextEditor.md) is built with: the core features it asked for, in the order their keys and rail buttons rely on (the @ menu takes keys first, the suggestion last), followed by the features an add-on brought.

## Methods

- `EditorFeatures.ALL`: the names of the core features: `assist`, `mentions`, `prompt`, `selection`, `history`, `suggestion`.
- `EditorFeatures.build(wanted = ALL)`: `wanted` is names of core features and [EditorFeature](EditorFeature.md) instances, in any order. Returns the instances to attach: new core ones, then the given instances. Throws "The editor has no feature named ..." for an unknown name.
