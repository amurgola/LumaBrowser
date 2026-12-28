# PageTips

`core/llm-server/ui/js/page/PageTips.js`

Hover labels for everything in the LLM page (chat, Setup, the modes drawn in it) that has a `title`, drawn inside
the page in the app's own style in place of the operating system's tooltip.

## Why

The system tooltip is a window of its own. On Linux under Wayland it is a popup surface that the desktop keeps above
every program, and the page's window is not told when another window covers it. A tooltip raised while the pointer
rested on a button of an unfocused LumaBrowser therefore stayed on screen over the program in front (reported
2026-12-25 with "New chat (Ctrl+Shift+N)" floating over an editor). A label drawn in the page cannot leave the page,
so it is hidden with it.

## Behaviour

- When the pointer enters an element with a `title`, that title and the titles of the elements around it are lifted
  off (with only the nearest lifted, the system would show the next one out) and kept. They go back when the pointer
  leaves, unless the page set a new one meanwhile. An empty `title` shows nothing.
- After `DELAY_MS` (450 ms) the nearest title shows in a small label centered under the element, `GAP` (6 px) below
  it, or above it when it does not fit below, kept `MARGIN` (4 px) inside the page. It wraps at `MAX_WIDTH` (360 px)
  and keeps the title's own line breaks. Moving to another element within `WARM_MS` (300 ms) of a label closing shows
  the next one at once.
- A press, a key or a scroll closes the label and keeps the titles lifted until the pointer leaves.
- The window losing the focus closes the label and also keeps the titles lifted: the pointer has not left, and a
  background window must give the system nothing to show.
- A title set during the hover (Collapse turning into Expand) is lifted too, by a MutationObserver on `title`
  attributes, and an open label follows it.
- The label is one [ResonantView](../resonant/ResonantView.md) (`tipText`, `tipStyle`) on a host appended to
  `<body>`; it takes no pointer events. It is drawn unseen first and measured, then placed (layout work, kind 7 in
  [UI exceptions](../../../../../ui/UiExceptions.md)).

The look is [ToolbarTips](../../../../../ui/shell/nav/ToolbarTips.md)`.RULES`, repeated in `RULES` because the LLM
page serves only `core/llm-server/ui`, where the shell's file is out of reach.

## Methods

- `new PageTips({ win, doc })`, `install()` (returns the instance).

Installed by [LlmTabPage](LlmTabPage.md) with the shared library.

## Not covered

Titles in documents this page embeds (a game or artifact frame), and titles in other pages: the shell's tab strip
and Settings, `luma://` pages, and web pages in tabs still use the system tooltip.
