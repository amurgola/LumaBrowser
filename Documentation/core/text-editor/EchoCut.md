# EchoCut

`core/text-editor/EchoCut.js`

Cuts the text a model repeats from around the place it was asked to write: the end of the text before, the start of the text after. Only an echo of at least 4 characters is cut.

## Methods

- `both(body, before, after)`: the leading and the trailing echo.
- `trailing(text, after)`: the end of `text` that repeats the start of `after`.
- `leading(text, before)`: the start of `text` that repeats the end of `before`.
