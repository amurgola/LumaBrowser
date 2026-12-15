# PageDom

`ide/webview/ui/PageDom.js`

The page's one DOM helper, used only by [CodeDecorator](CodeDecorator.md) (code headers inside rendered markdown,
the allowed exception); everything else is drawn by the page view.

## Methods

- `PageDom.div(cls, html)`: a div with a class; `html` (escaped or constant markup only) becomes its innerHTML.

## Globals

Reads `document`.
