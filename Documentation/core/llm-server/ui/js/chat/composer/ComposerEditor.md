# ComposerEditor

`core/llm-server/ui/js/chat/composer/ComposerEditor.js`

The app's [TextEditor](../../editor/TextEditor.md) on the composer's textarea, where the box already is: a suggestion at the cursor once the writer pauses, and actions on a selection (Rewrite this). The composer keeps its own keys and menus; the editor only adds to them, and adds nothing where the app's writing help is off or cannot be reached. A `ChatMode` component (`composerEditor`); [ComposerView](ComposerView.md) calls `attach` after its own listeners.

## Methods

- `constructor(ctx, { client } = {})`: `ctx` is the [ChatContext](../ChatContext.md); `client` an [EditorClient](../../editor/EditorClient.md), the page's shared one when left out.
- `attach(textarea)`: gives a composer box the editor with the `suggestion` and `selection` features, the `suggestion` and `rewrite` tools, and a [ComposerEditorFeature](ComposerEditorFeature.md). The context is `{ contextType: 'text', initiator: { kind: 'chat', id: <open conversation>, label: 'Chat composer' }, prompt, tools }`; the prompt says the text is a message the writer types to an AI assistant, to be continued in the writer's voice. It first drops the editors of boxes no longer on the page, and touches the box only once the editor service has answered: a page that cannot reach it (the web app on another machine, a page opened from disk) keeps its plain box. It does nothing when ResonantJs is not loaded, or when the box already has an editor.
- `editorOf(textarea)`: the editor on that box, or `null`.
- `detachAll()`: destroys every editor and leaves the boxes as they were.
