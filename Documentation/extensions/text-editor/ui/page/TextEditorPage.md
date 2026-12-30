# TextEditorPage

`extensions/text-editor/ui/page/TextEditorPage.js`

Entry of the editor page (`ui/page/index.html`, which loads `/llm-ui/base.css`, `luma-components.css` and the classic `/llm-ui/resonant.js` first). It creates the app's [TextEditor](../../../../core/llm-server/ui/js/editor/TextEditor.md) (from `/llm-ui/js/editor/`, styled by `/llm-ui/css/text-editor.css`) with an [EditorClient](../../../../core/llm-server/ui/js/editor/EditorClient.md), so its tools, model list and @mentions come from the app, and with its contexts (`contextType: 'text'`, initiator `Text Editor page`, tools `['suggestion', 'rewrite', 'assist', 'compose']`, the open `documentId`, and `ASSIST`: the star titled "Rewrite the whole text" whose prompt rewrites the entire text in fresh wording, rephrasing every sentence, keeping meaning, facts, names, voice, paragraphs and length and correcting spelling and grammar), keeps the writer's documents in the app (the [DocumentList](DocumentList.md) on the left; each document's text, history and mentions are saved together 600 ms after the last edit, and before a switch), shows the [ContextPanel](ContextPanel.md) on the right behind the Context button (its status polled every 2.5 s), offers the title and the kind (Story, CV, General: detected, and changeable) in the header, fills the model picker, and shows the status line.

The page's markup (in `index.html`) is one [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on the body, its state the parts' `STATE` objects plus `title`, `kind` and `kindOptions`, `model` and `modelOptions` (`APP_DEFAULT_MODEL` first), `contextState` (the Context button's status) and `statusText`. Its handlers route presses and choices: `openDocument`, `removeDocument`, `newDocument`, `rename`, `titleKey`, `pickKind`, `pickModel`, `toggleContext`, `editEntity`, `saveBiography`, `biographyToModel`, `cancelBiography`. The editor itself gets a fresh element per document and draws its own markup.

The kind and model selects open the app's own dropdown ([SelectMenu](../../../../core/llm-server/ui/js/select/SelectMenu.md)): no core entry runs on this page, so `start()` installs it itself (`_installDropdowns`). The add-on can run on an app from before that module existed, so it is loaded with a guarded dynamic `import()`, never a static one: there the import fails quietly and the selects keep the system's list.

## Methods

- `constructor({ documentRef, storage, api, editorClient, Resonant, confirm, now, pollMs })`: `api` is the [PageApi](PageApi.md) for the documents, `editorClient` the app's editor service (default `EditorClient.shared()`). `start()`.
- The picker lists the app's chat models (from the editor client) under `App default`; the choice is saved on the document (the background reading uses it too) and kept in `localStorage` (`luma.textEditor.model`) as the model for new documents.
- Each document gets a fresh editor surface, and its save callbacks check the document id, so a late save can never write one document's text into another.
- The open document's id is kept in `luma.textEditor.document`. A draft from the earlier single-draft page (`luma.textEditor.draft`, `.history`, `.mentions`) becomes the first document, and those keys are cleared.
- `stop()` flushes and stops polling.

## Kind change (2026-12-23)

After the writer picks another kind the page calls `editor.updateContext({})`, so the editor asks for its selection actions again: the check is worded for the kind.
