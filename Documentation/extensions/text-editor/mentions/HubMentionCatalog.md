# HubMentionCatalog

`extensions/text-editor/mentions/HubMentionCatalog.js`

The Hub items a writer can @mention, as one searchable list: people (contacts), contexts (companies, groups), threads (conversations, the latest 300) and tasks. The Hub's only text query loads every contact, so the list is read once, kept for 30 s, and each keystroke filters it here.

## Methods

- `constructor({ hub, now })`.
- `search(query, limit)` -> `[{ source: 'hub', kind, id, label, hint }]`: names that start with the query first, then names with a word starting with it, then names that only contain it; within each, people and contexts before threads and tasks.
