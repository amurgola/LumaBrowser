# ImageDefaultRows

`ui/shell/settings/providers/ImageDefaultRows.js`

The image rows of the Defaults as view models, and `TEMPLATE`, the row: a role's server picker and, under it, the model picker (`res-options` with optgroups). `rows(imageCfg)` gives one row per role in `ROLES` (generation, editor, video) that has a server of its kind: label, select id, the active server and the server options (shared ones marked), and the model part: whether the model row shows (a remote server with models, or a local slot with models and a `modelField`), the target (`serverId` or `modelField`), the model (empty while the saved one is not installed), and the options: `modelOptions(server)` (optgroups per family and line through `ModelTreeOptions.groups`, a peer list kept flat in its order) after a first entry (empty value): Host default for a shared server, or the disabled `CHOOSE` ("Choose a model") while a local slot's saved model is not installed. `row(imageCfg, role)`, `kindOf(roleKey)`.

## Globals

None.
