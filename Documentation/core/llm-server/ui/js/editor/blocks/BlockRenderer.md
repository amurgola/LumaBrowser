# BlockRenderer

`core/llm-server/ui/js/editor/blocks/BlockRenderer.js`

One block's Markdown as HTML through the app's [MarkdownRenderer](../../markdown/MarkdownRenderer.md) (which escapes everything first, so raw HTML stays text). The renderer has no quotes (escaping turns `>` into `&gt;` before its quote rule runs), so a quote is rendered from its inner text inside a `<blockquote>`; an open fence gets a closing fence for the look. The owner's `decorate(html)` then adds the inline syntax it knows (the notes page's wikilinks). Headings of level 5 and 6 render as text, as in the chat.

## Methods

- `html(block, decorate)` -> the HTML; '' for a blank block.
