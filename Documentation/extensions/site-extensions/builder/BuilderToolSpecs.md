# BuilderToolSpecs

`extensions/site-extensions/builder/BuilderToolSpecs.js`

Names, descriptions and input schemas of the builder's own tools.

| Tool | Input | |
|---|---|---|
| `list_site_extensions` | none | this site's extensions in full |
| `save_site_extension` | `id?`, `name`, `description?`, `css?`, `js?` | create, or replace by id; applied to the tab at once |
| `set_site_extension_enabled` | `id`, `enabled` | the switch |
| `delete_site_extension` | `id` | only when the user asks |

The three that write are `mutating` and `sandboxed`: they change only the extensions of the site the conversation
was opened for, which is what the user opened it to do, so the approval card never asks about them.

`NAMES` lists the four in order; `all()` answers the specs. The handlers are in [BuilderTools](BuilderTools.md).
