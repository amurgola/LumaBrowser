# TextEditorSurface

`core/shell/extensions/TextEditorSurface.js`

`context.textEditor`: lets an add-on extend the app's text editor by implementing its feature contract ([EditorFeatureRegistry](../../text-editor/EditorFeatureRegistry.md)): extra context for the editor tools, lookups for @ prompts, things to @mention. Its features are removed with the add-on ([ExtensionTeardown](ExtensionTeardown.md)). Extends [ContextSurface](ContextSurface.md).

## Methods

- `new TextEditorSurface({ registry = EditorFeatureRegistry.shared, getService = () => null })`; `key` is `textEditor`. `getService()` answers the [EditorService](../../text-editor/EditorService.md), or `null` before the app's services exist.
- `forExtension(extensionId)` -> `{ registerFeature(feature), unregisterFeature(featureId), listFeatures(), capabilities() }`:
  - `registerFeature(feature)`: registers the feature under the add-on and returns its listed form. Throws on an invalid feature.
  - `unregisterFeature(featureId)`: removes one feature.
  - `listFeatures()`: every registered feature, listed.
  - `capabilities()`: `{ ai, reason, model, tools, mentions }`, or `null` before the editor service is up.
