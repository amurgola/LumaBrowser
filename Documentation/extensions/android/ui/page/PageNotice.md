# PageNotice

`extensions/android/ui/page/PageNotice.js`

The message area of the device page, shown in place of the screen: a ResonantView bound over the page's `#notice`
section in `index.html` (variables `shown`, `text`, `actionLabel`, `choices`; the page loads
`/llm-ui/resonant.js` and the class imports `/llm-ui/js/resonant/ResonantView.js` from the gateway).

## Methods

- `new PageNotice(root)`: `root` defaults to `#notice`.
- `show(text, { label, run })`: the text, and the `#notice-action` button only when there is an action.
- `choose(text, choices)`: the text and one button per `{ label, run }` in `#notice-list`.
- `hide()`: hides the section (the `hidden` attribute, which the page's stylesheet keys on).
