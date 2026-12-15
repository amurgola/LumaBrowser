# EditorFeatureRegistry

`core/text-editor/EditorFeatureRegistry.js`

The feature contract on the app side. Extensions contribute features that extend what every editor's tools know. The core tools ask this registry; a feature that throws is passed over, so one add-on never breaks the editor. Extends [ContributionRegistry](../shared/registry/ContributionRegistry.md); error messages start with `registerEditorFeature`. An extension registers through [TextEditorSurface](../shell/extensions/TextEditorSurface.md), and its features go with it ([ExtensionTeardown](../shell/extensions/ExtensionTeardown.md)).

A feature is `{ id, label?, enrichContext?(context, args), lookups?(context, text), mentions?: { search(query, context), context(item, context) } }`. It must implement at least one of the three. A non-function `enrichContext` or `lookups`, or `mentions` without both functions, is refused.

## Methods

- `EditorFeatureRegistry.shared`: the registry the app uses.
- `enrich(context, args)`: runs every `enrichContext` in registration order and returns the enriched context. A feature that returns nothing or throws leaves the context as it was.
- `lookups(context, text)`: the first feature's answer (`{ run(name, query) }`), or `null`.
- `hasMentions()`: whether any feature offers mentions.
- `searchMentions(query, context)`: asks every feature's `mentions.search` and returns `{ items: [{ source, kind, id, label, hint }], available }`, at most 8 items. `available` is false when no feature offers mentions.
- `mentionContext(item, context)`: `item` is `{ source, kind, id }`. The first feature whose `mentions.context` returns text answers `{ text }`; `{ text: '' }` when none does.
- Inherited: `register`, `unregister`, `unregisterByExtension`, `get`, `getById`, `has`, `list`. A listed feature is `{ id, label, enriches, lookups, mentions }` (booleans); the functions never leave the main process.
