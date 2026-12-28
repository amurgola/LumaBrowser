# SiteExtensionSchema

`extensions/site-extensions/SiteExtensionSchema.js`

`ensure(db)` creates `site_extensions` and its index on `site`.

| Column | |
|---|---|
| `id` | `sext_<time>_<random>` |
| `site` | host name without `www.` |
| `name`, `description` | |
| `css`, `js` | the code; either may be empty, not both |
| `enabled` | 0 or 1 |
| `conversation_id` | the builder chat that wrote it, or null |
| `last_error` | what the script threw in the last page it ran in, or null |
| `created_at` | |
| `updated_at` | moves only when `css` or `js` changes: the version of the code |
