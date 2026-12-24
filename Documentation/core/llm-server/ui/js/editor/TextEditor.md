# TextEditor

`core/llm-server/ui/js/editor/TextEditor.js`

The app's text editor, built to be the base of every user-editable text area: a text surface ([TextSurface](surface/TextSurface.md), a [FieldSurface](surface/FieldSurface.md) over a textarea by default) plus a list of features attached to it. On its own it is a text box bound to a ResonantJs variable; each feature adds one thing and can be left out. Plain text only for now (no markup). It is served at `/llm-ui/js/editor/` and themed with the app tokens in `core/llm-server/ui/css/text-editor.css`.

The surface's text is the ResonantJs variable `draft` (a scoped instance, `bindToWindow: false`). The editor element carries `.luma-rim` for the working rim.

## Features

The core features, in the order their keys and rail buttons rely on ([EditorFeatures](EditorFeatures.md)):

- [AssistStar](assist/AssistStar.md): the star that reworks the whole text with the context's assist prompt.
- [MentionsFeature](mentions/MentionsFeature.md): @mentions that bring context to the tools unseen.
- [PromptWriter](compose/PromptWriter.md): an @ prompt that writes in place with the `compose` tool.
- [SelectionActions](selection/SelectionActions.md): Rewrite this and Earlier versions over a selection.
- [HistoryFeature](history/HistoryFeature.md): every change, with a timeline to restore from.
- [SuggestionFeature](suggestion/SuggestionFeature.md): the faint finish of the sentence after a pause.

An add-on's own features are [EditorFeature](EditorFeature.md) instances in the `features` option, attached after the core ones. An AI feature acts only for tools the editor's context lists and the app allows.

## Methods

- `constructor(host, options)`. `host` is the element the editor fills. Options:
  - `context`: `{ contextType, model, initiator, additionalContexts, prompt, tools, assist?, documentId? }` (see [EditorContext](../../../../text-editor/EditorContext.md)). `tools` defaults to all four; `assist: { prompt, title? }` shows the star; `documentId` names a document an add-on feature knows more about.
  - `features`: names of core features and `EditorFeature` instances; every core feature by default.
  - `client`: an [EditorClient](EditorClient.md). The editor then runs its tools and finds its @mentions through the app and offers only what the app's capabilities allow. Or give the calls yourself: `runTool(name, context, args, signal)`, `searchMentions(query)` and `mentionContext(item)`. An option given by the owner wins over the client.
  - `surface(editor)`: a `TextSurface` for text that is not in a plain field; `multiline: false` makes the field a one-line input; `field` is the page's own textarea or input.
  - `Resonant` (default `window.Resonant`), `text`, `placeholder`, `history` and `mentions` (what `onHistory` and `onMentions` gave in an earlier session), `now()`.
  - Listeners: `onChange(text)`, `onStatus(status, detail)` ([EditorStatus](EditorStatus.md)), `onHistory(stored)`, `onMentions(stored)`.
- `TextEditor.enhance(field, options)`: gives a textarea or input the page already has the editor's features, where it is: the editor's element is put right after it and lies over it. Returns the mounted editor; `destroy()` leaves the field as it was.
- `TextEditor.overlay(element, options)`: gives an element that draws its own text (a Monaco editor) the editor's features, where it is, without touching its DOM: the editor's element is put right after it, and `options.surface(editor)` (required) gives the TextSurface over its text, which keeps the editor's element over the element's box (as [MonacoSurface](surface/MonacoSurface.md) does). Returns the mounted editor; `destroy()` removes the editor's element.
- `mount()` -> the editor; `destroy()`.
- A page that sets its own field from script (clears a box after a send) is heard through the surface's `reset` handler: what was showing over the old text is dismissed, and the change counts as a `replace`.
- `text` (get/set): setting it dismisses what was showing over the old text (a suggestion, the selection actions, the @ menu) and counts as a `replace` change.
- `updateContext(changes)`: changes part of the context (model, prompt, extra contexts, tools, assist) for the next tool call.
- `setCapabilities({ ai, tools, mentions })`: what the app allows. With a client the editor asks the app itself on mount, and offers no AI until it has answered or when it cannot be reached. It also follows a choice made on the same page (the client's `watch`), until it is destroyed.
- `capabilities()`: what the app allows the editor (`{ ai, tools, mentions, model }`), or `null` for an editor without a client. A feature of the owner reads the writing `model` here.
- `liesOver()`: true when the editor lies over something the page owns (`enhance`, `overlay`). Its own element is then only as big as that thing, so what floats by the text may leave its box.
- `focus()`, `context()` (the context plus every feature's `contexts()`), `offers(tool)` (the context lists it and the app allows it), `runTool(name, args, signal)`.
- `replace(start, end, text, change)`: puts text over the range as if typed, so Ctrl+Z takes it back; `change` is `{ source, label }` for the features that hear of the edit.
- `feature(id)`: the attached feature, or null. `isBusy()`: a feature works on the whole text. `isCursorHeld()`: a feature has something open at the cursor.
- `lock(status)`: dismisses every feature's display and reports the status. `status(status, detail)`, `notify(name, payload)` (calls `options.on<Name>`), `now()`.
- `addRailButton(markup)`, `addPanel(markup)`: where a feature puts its button and its floating element. `mark(owner, marks)`: the stretches one feature wants tinted, kept apart per feature.
- `resonant`, `surface`, `host`, `options`: what features reach the editor through.
- `TextEditor.STATUS`, `TextEditor.DEFAULT_TOOLS`.

Escape while a feature works gives the work up; any other key goes to the features in turn until one takes it.

## Selection actions option (2026-12-23)

`options.selectionActions(context)` -> `{ actions: [{ id, label, working }] }` gives [SelectionActions](selection/SelectionActions.md) more to offer on a selection; each is run by the `rewrite` tool with `{ action: id }`. With a `client` the editor asks the app (`client.selectionActions`).

## Fresh capabilities (2026-12-23)

- `refreshCapabilities()`: asks the client again what the editor may offer (the client keeps its answer for 15 s, so this may be called often) and calls `setCapabilities` only when the answer changed. An app that does not answer leaves the editor with what it knew; an editor without a client has nothing to ask. `capabilities()` now also carries `sidePromptsKept`.
