# DocumentSchema

`extensions/text-editor/documents/DocumentSchema.js`

The add-on's tables in the app database, created if missing. Table names start with `te_` and are declared in the [manifest](../manifest.md) under `core:database`.

- `te_documents`: id, title, kind, kind_source (`detected` or `chosen`), model, text, history (JSON), mentions (JSON), created_at, updated_at.
- `te_sections`: one model reading per section, keyed by (document_id, signature): position, title, start_at, end_at, summary, entities (JSON), kind_guess.
- `te_entities`: (document_id, id): name, kind, aliases (JSON), biography, facts_signature, biography_source (`model` or `writer`).
- `te_digests`: document_id, signature (of the section summaries it was built from), summary.

## Methods

- `TABLE_NAMES`, `TABLES` (the CREATE statements).
- `ensure(db)`: runs the CREATE TABLE IF NOT EXISTS statements.
