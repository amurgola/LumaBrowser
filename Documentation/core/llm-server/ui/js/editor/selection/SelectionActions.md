# SelectionActions

`core/llm-server/ui/js/editor/selection/SelectionActions.js`

The selection actions feature of a [TextEditor](../TextEditor.md) (`ID` `selection`): an area that floats over the text the writer selected. It lists what can be done with the selection (**Rewrite this**, shown when the editor offers the `rewrite` tool, then the actions the app's features add, such as **Shorten** or **Check against the story**, and **Earlier versions**, shown when the [history feature](../history/HistoryFeature.md) has any for the selection), runs the action's editor tool, and shows the options it returns; choosing one replaces the selection. An [EditorFeature](../EditorFeature.md); without the history feature there are no earlier versions.

The area is a [ResonantView](../../resonant/ResonantView.md) mounted on the element `MARKUP` builds (the editor's own instance skips it): `actions` and `options` are button lists drawn with `res-container` from `TEMPLATES` (`selectionAction`, `selectionOption`; handlers `runAction` and `chooseOption`), `status` is the status line, `open` decides `hidden`, `place` is its `top`/`left`, and a press inside it (`keepFocus`) keeps the text focused. The phase (`menu`, `working`, `options`, `note`, `failed`) is `data-phase` on the panel (`.is-working` while working), and CSS shows the part each phase needs.

## Behaviour

- A non-blank selection opens the menu; a collapsed or blank one closes it. A selection already seen is left alone, so the key up after Escape does not reopen what Escape closed. It does not follow the selection while a feature works on the whole text.
- Running an action sends `editor.runTool(tool, { selected, before, after }, signal)` and puts `.is-working` on the panel, which carries `.luma-rim`: the shared working rim from `luma-components.css` runs round its edge until the answer arrives (see the Working rim rule in [DesignSystem](../../../../../../ui/DesignSystem.md)).
- Added actions: on attach and whenever the editor's context changes, the feature asks the editor's `selectionActions(context)` option (with an [EditorClient](../EditorClient.md), the app's `/api/editor/actions`) for `{ actions: [{ id, label, working }] }`, only while the editor offers the `rewrite` tool; a late answer to an earlier question is dropped and a failed one leaves the menu with its own actions. They show after Rewrite this (the menu wraps onto a second row in a narrow editor) and run the `rewrite` tool with `action: id`. Their options show the tool's `notes` above each text, and the change they make is labelled with the action's label in the history. An answer with no options and a `message` (the action found nothing to change) shows that message in the `note` phase, not as a failure.
- A new selection, an edit, Escape or a press outside the editor closes the area and aborts a call still running; a late answer is dropped.
- Earlier versions shows the passage's past wordings as the same option cards, each with a note ("Before Rewrite the whole text, 3 min ago", from [HistoryLabels](../history/HistoryLabels.md)); choosing one replaces the stretch that wording covered (at least the selection) as a `restoreArea` change. No rim: nothing is asked of a model.
- An `{ error }` the tool returns is shown as it is in the status line (`failed` phase).
- Every option carries the stretch it replaces and the text that must still be there; a chosen option replaces it only if so, through `editor.replace`, so Ctrl+Z restores the original.
- A press inside the area calls `preventDefault`, so the field keeps focus and its selection stays visible.
- Placement: above the selection's first line when there is room, else below its last line, kept inside the editor. The room is the editor's own box, or the window's when the editor lies over a field of the page (`editor.liesOver()`; a one-line box has no room of its own); measured with the surface's `pointAt` right after the view has drawn (`flush`), and again when the text scrolls.

## Methods

- `SelectionActions.ID`, `TOOL` (`'rewrite'`), `REWRITE`, `HISTORY`, `PHASE`, `MARKUP`, `TEMPLATES`.
- `attach(editor)`, `detach()`, `onContext()`, `onSelection()`, `onInput()`, `onScroll()`, `onOutsidePress()`, `onKey(event)` (Escape closes), `dismiss()`.
- `follow()`: opens, updates or closes the menu for the current selection.
- `isOpen()`, `close()`.
