# ReadmeHtml

`core/llm-server/ui/js/models/ReadmeHtml.js`

The HTML pass of the README renderer: rewrites the HTML a model card mixes into its Markdown as Markdown or as our own vaulted markup, before the text is cut into blocks.

## Methods

- `new ReadmeHtml(vault, inline, links).rewrite(source)`. In order: `<style>` and `<svg>` go with their content; images (HTML and Markdown) become their alt text; `<br>` becomes the vault's break; wrapper tags (`p`, `div`, `center` and the like) become blank lines, inline noise tags (`span`, `font`, `sub`, media) go and keep their text; then `<a>`, headings, lists, tables ([ReadmeHtmlTable](ReadmeHtmlTable.md)) and `<details>` are rebuilt from the innermost out.
- A tag without its partner is dropped and its text kept; a stray `<li>` becomes a Markdown item. Tags it does not know stay in the text and are escaped later.
- In a Markdown table row or a quote line a wrapper becomes a space instead of blank lines, so the row stays whole.
- `10<sup>9</sup>` becomes `10^9`; other superscripts keep just their text.

## Globals

None.
