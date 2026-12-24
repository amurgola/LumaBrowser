# Stylesheet

`core/llm-server/ui/js/dom/Stylesheet.js`

Adds a feature's styles to a page once per element id.

- `Stylesheet.link(id, href, doc = document)`: a linked stylesheet.
- `Stylesheet.css(id, text, doc = document)`: CSS text. A `<Feature>Styles` class keeps the text and calls this from
  its `ensure()`.

Both do nothing when the id is there already or `doc` is null.
