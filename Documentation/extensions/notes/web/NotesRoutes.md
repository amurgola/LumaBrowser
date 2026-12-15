# NotesRoutes

`extensions/notes/web/NotesRoutes.js`

Controller for `/api/ext/notes`; only routes to [NoteService](../vault/NoteService.md). Note paths travel in the query or the body. Replies `{ success, data }`, or 400 `{ success: false, error }`.

- `GET /vault`, `GET /tree`.
- `GET /note?path=`, `PUT /note { path, text }`, `POST /note { folder, title, text }`, `POST /note/rename { path, title }`, `POST /note/delete { path }`.
- `POST /folder { parent, name }`, `POST /link { target }`.
- `GET /search?q=&titles=1`, `GET /backlinks?path=`.
- `/page/`: the page folder, never cached.
