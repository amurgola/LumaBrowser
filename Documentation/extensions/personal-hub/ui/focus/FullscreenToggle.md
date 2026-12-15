# FullscreenToggle

`extensions/personal-hub/ui/focus/FullscreenToggle.js`

The focus screen's full-screen switch: puts the screen's own element into full screen (the Fullscreen API). LumaBrowser turns page full screen into a full-screen window with the page covering it ([TabFullscreen](../../../../core/browser/tab-view/TabFullscreen.md)), so the screen fills the monitor its window is on and nothing else. A quiet icon button (stroked expand and collapse icons) named `Full screen` or `Leave full screen`; `F` toggles it. It is a ResonantView of its own (`MARKUP`, the icon written with `res-html`, the name with `res-attr`), mounted in the place the page gives it (`.hub-fx-bar`); without the Fullscreen API the button stays hidden.

## Methods

- `new FullscreenToggle({ target, onError })`; `mount(place)` -> this, `available()`, `isOn()`, `toggle()`, `dispose()`.
