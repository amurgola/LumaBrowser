# ModelMenu

`ide/webview/ui/ModelMenu.js`

The model the session answers with, in the header (`#whoModel`, by the name LumaBrowser shows for it), and the menu
under it (`#models`) that changes it: "LumaBrowser's default", which the session then follows, or any model the app
lists. A pick applies from the next turn and stays with the conversation. A session whose agent is pinned to a model
shows a note instead of a choice.

The menu asks the app for its list each time it opens (`list-models` through the host's `bridge` message) and shows
once the `models` frame arrives. The page also asks when its window gets the focus back, which is how a model changed
in LumaBrowser reaches the header. An app from before the model names gets no questions: the header then shows the
ref, as a button that opens nothing.

## Methods

- `ModelMenu.TEMPLATES` (`modelRow`, `modelRow:note`), `ModelMenu.initialState()`
  (`modelText`, `modelTitle`, `modelFixed`, `modelMenuClass`, `modelRows`), `ModelMenu.handlers(page)`
  (`toggleModels`, `pickModel`).
- `new ModelMenu(view, el, page)`: `el.bar`, `el.models`. `listed`: the models the app listed last.
- `paint()` (the header button), `toggle()`, `refresh()`, `show(listing)` (a `models` frame), `pick(row)`
  (`set-model`), `close()`, `isOpen()`. Escape and a press outside close it; Escape is taken in the capture phase,
  before the composer's (which would empty the box) and the page's (which would stop the turn).
