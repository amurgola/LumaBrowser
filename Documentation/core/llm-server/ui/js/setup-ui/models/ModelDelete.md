# ModelDelete

`core/llm-server/ui/js/setup-ui/models/ModelDelete.js`

The model row's Delete in the Setup list.

## Methods

- `ModelDelete.actions(m, key)`: the row's `delete-model` action (tone `ghost danger`, which the actions bar puts at its
  far end), or none for a model the main process named nothing to delete for (`m.deletes` empty).
- `ModelDelete.question(m, isDefault)` -> `{ title, message }`: "Delete <name>?", then every file that goes with its
  size and what it is when it is not the weights (`m.deletes`, at most `LISTED` names and a count of the rest), the
  total, a line when tuned versions go with it, a line when it is the default model (it is stopped if running and Chat
  defaults needs another), and "This cannot be undone."
- `new ModelDelete(ctx)`, `run(key)`: finds the model in the last scan, asks, calls `api.deleteModel(key)` and shows
  the view the main process answers with ([ModelsCard](ModelsCard.md)`.showView`). A refusal is shown in an alert and
  the list is read again. Without the model or the API it does nothing.

What goes is decided by the main process ([InstalledLlmModelRemover](../../../../ipc/InstalledLlmModelRemover.md)`.targets`,
sent with the models view as `deletes`), so the question lists exactly what the delete removes.
