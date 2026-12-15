# BlockDocument

`core/llm-server/ui/js/editor/blocks/BlockDocument.js`

A Markdown document as a column of rendered blocks (Logseq's model): the block being written is a core [TextEditor](../TextEditor.md) holding that block's raw Markdown, every other block is plain HTML from [BlockRenderer](BlockRenderer.md). Only one editor is alive at a time, so typing costs the same in a 500-block note as in a short one (the verify script measures it). Reusable: nothing in it knows about notes. Styled by `core/llm-server/ui/css/block-document.css` (load it after `text-editor.css`): the editing block's editor has no frame and the same type and padding as a rendered block, marked by a thin accent bar, so the page reads as one document.

Model: a [BlockList](BlockList.md) over [BlockSplitter](BlockSplitter.md); text in, text out, losslessly.

## Behaviour

- A press on a rendered block opens it, the caret where the press was ([RenderedCaret](RenderedCaret.md)). A press on a link in a rendered block does nothing here (its mousedown is held, so focus stays in the open block) and the owner handles the click. A press below the last block opens a new empty block after it.
- Keys ([BlockFlow](BlockFlow.md)): Up/Down/Left/Right off the block's edge move to the neighbour, Backspace at the start joins, Escape leaves.
- A blank line typed into the open block (outside a fence) cuts it at once, after the editor has handled the input: the caret goes on in the block it is in now (a new empty block when it sat on the blank line). Enter alone is a line break in the block, so Enter in an empty document just gives a new line.
- Leaving a block (another block opened, Escape, focus moving out of the document; not the window losing focus) renders it again, re-cut into the blocks it now holds; a blank block is dropped unless it is the only one.
- `onChange(text)` hears the whole text after every change, built from cached text before and after the open block.

## Methods

- `constructor(host, { text, onChange, editor, features, decorate, placeholder })`. `editor`: options for every block's TextEditor (`context`, `client`, `Resonant`, `runTool`, `onStatus`, ...). `features({ index, textBefore })` -> the names and EditorFeature instances for the block being opened, built afresh each time; `textBefore` is the joined text above it. `decorate(html)` -> html for inline syntax the renderer does not know. `placeholder`: shown while the document is one blank block.
- `mount()` -> the document; `destroy()`.
- `text` (get, and set to show another text with no block open), `editor` (the live TextEditor or null), `focus()` (opens the first block when none is open), `leave()`.
