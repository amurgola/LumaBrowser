# HubMentionFeature

`extensions/text-editor/mentions/HubMentionFeature.js`

The Hub as a feature of the app's text editor (the contract of `context.textEditor.registerFeature`, see [EditorFeatureRegistry](../../../core/text-editor/EditorFeatureRegistry.md)): its people, contexts, conversations and tasks can be @mentioned in any editor, and each mention brings what the Hub knows of it to the editor's tools, never into the text. With the Hub off it offers nothing.

## Methods

- `HubMentionFeature.ID` (`text-editor.hub-mentions`), `HubMentionFeature.SOURCE` (`hub`).
- `constructor({ hub, now })`: `hub()` answers the personal-hub API, or null when the Hub is off; `now()` is the clock for the [HubMentionCatalog](HubMentionCatalog.md).
- `contract()` -> the feature object for the registry, labelled "Hub mentions", with `mentions` only:
  - `search(query)`: up to 8 items from the catalog; none when the Hub is off.
  - `context(item)`: [HubMentionContext](HubMentionContext.md)`.build` for an item whose source is `hub`; `''` for any other item, a gone item or the Hub off.
