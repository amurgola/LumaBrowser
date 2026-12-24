# ReadmeInline

`core/llm-server/ui/js/models/ReadmeInline.js`

Renders one inline run for the README renderer: Markdown links and bare addresses go through [ReadmeLinks](ReadmeLinks.md), paired `b/strong`, `i/em` and `s/del/strike` tags are rebuilt (strays dropped), the rest is escaped, then bold, italics and strikethrough are applied to the escaped text. Underscores count only at word edges, so `snake_case` stays as written.

## Methods

- `new ReadmeInline(vault, links).render(raw)`; `renderLabel(raw)` is the same without links, for the text of a link.
- `ReadmeInline.escapeText(value)` escapes but keeps character references (`&nbsp;`); `ReadmeInline.stripTags(value)`.

## Globals

None.
