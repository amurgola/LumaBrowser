# AssistantTable

`extensions/personal-hub/assistant/AssistantTable.js`

Base of the assistant's repositories: plain queries over one table whose rows are one model. A subclass names the table, its key column, the model and which column holds each model field (COLUMNS), which fields are stored as JSON and which as 0/1, and adds its own intent-named queries over _select. Rows come back as models; models (or plain objects) go in. No logic beyond mapping lives here.

## Construction

`constructor(db)`: db is the extension's DatabaseService.

## Methods

- `get(key)`
- `insert(record)`: Inserts a new row; returns it as read back.
- `save(record)`: Updates the row with the record's key, or inserts it when there is none (never ON CONFLICT: the table scan of the DatabaseService would read its SET as a table).
- `update(key, changes)`: changes: { modelField: value } for some fields; returns the row as read back, or null when there is none.
- `delete(key)`
