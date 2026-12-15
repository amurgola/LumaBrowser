# EditorRoutes

`extensions/text-editor/web/EditorRoutes.js`

Controller for `/api/ext/text-editor`: the documents page and its calls. It only routes. The editor on the page, its tools, its model list and its @mentions are the app's own ([EditorApiRoutes](../../../core/text-editor/web/EditorApiRoutes.md) at `/api/editor`, and `/llm-ui/js/editor/`).

## Routes

- Documents ([DocumentService](../documents/DocumentService.md)): `GET /documents`, `POST /documents` (`{ title, text, history, mentions, model }`), `GET`, `PUT` (`{ text, history, mentions, model }`, any of them) and `DELETE /documents/:id`, `POST /documents/:id/title`, `POST /documents/:id/kind`.
- Writing context ([WritingContext](../writing/WritingContext.md)): `GET /documents/:id/context` (the overview for the Context panel), `PUT /documents/:id/entities/:entityId` with `{ biography }`.
- Bodies up to 32 MB (a long book with its history). The document routes answer 400 when the app has no database for the add-on.
- Static, never cached: the `ui` folder, so the page is at `/page/`, the same layout as on disk.

Replies are `{ success: true, data }` or `{ success: false, error }` with status 400. Copies the gateway's `baseUrl` into the API's `gatewayInfo` for [EditorTabs](../EditorTabs.md).
