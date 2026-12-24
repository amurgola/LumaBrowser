# EditorApiCalls

`core/text-editor/web/EditorApiCalls.js`

The calls the app's text editor service answers, as one table that does not know how a call arrived. The HTTP routes
of `/api/editor` ([EditorApiRoutes](EditorApiRoutes.md)) and the terminal bridge
([SessionEditorCalls](../../../extensions/code-mode/terminal/SessionEditorCalls.md), reached through
[TextEditorSurface](../../shell/extensions/TextEditorSurface.md)`.call`) both answer from it, so a call means the same
thing on either way in.

## Methods (static)

- `CALLS`: `[method, path pattern, run(service, { params, body, signal })]` rows. A `:name` segment is a parameter.
  `GET capabilities`, `PUT capabilities`, `GET models`, `POST tools/:name`, `POST actions`, `POST mentions`,
  `POST mentions/context`, each onto the [EditorService](../EditorService.md) method of the same job.
- `answer(service, { method, path, body?, signal? })` -> `{ status, reply }`. `reply` is `{ success: true, data }`
  (status 200), `{ success: false, error }` with status 400 when the service threw, or 404 for a call the table
  does not have. `path` is relative to the service (`tools/suggestion`); a leading slash and a query are ignored.
- `find(method, path)` -> `{ run, params }` or null.
