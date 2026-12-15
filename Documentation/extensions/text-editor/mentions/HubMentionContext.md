# HubMentionContext

`extensions/text-editor/mentions/HubMentionContext.js`

The context around one mentioned Hub item, as plain text for a model: who a person is (profile, company, role) and their recent conversations; what a context is and who is in it; a thread's latest messages; a task and its comments; each with recent timeline entries. Read from what the Hub has stored: no model is called and nothing is fetched from the web. Capped at 4000 characters.

## Methods

- `HubMentionContext.build(hub, kind, id)` -> the text, or `''` when the item is gone.
