# SetupClickRouter

`core/llm-server/ui/js/setup-ui/SetupClickRouter.js`

One delegated click listener on the document body for the Models card head's "Search models" button (`data-open-model-search`), which sits in the page's static HTML. The Defaults, Frameworks, Models and Server Info cards, the fit test and every runtime and model row (LLM, Image) are views with handlers of their own.

## Methods

- `new SetupClickRouter(ctx, { modelSearch })`; `start()` binds the listener on `document.body`.
- `onClick(target)`: a click inside `[data-open-model-search]` calls `modelSearch.open()`; one inside `[data-open-image-search]` (the Image models card head) calls `imageSearch.open()`, the image search (CivitAI or Hugging Face, where it was last used).

## Globals

Listens on `document.body`.

## Changes (2026-11-22, framework refactor)

`parts.rows` is the shared `ctx.rows`, so the help toggles of the Frameworks card's option rows work like those of the Chat defaults card.

## Changes (2026-12-13, Chat defaults and Frameworks views)

The help toggle branch (`rows.handleClick`) and the Tune branch (`_tune`, now [TuneOpener](TuneOpener.md)) are gone: both cards are views whose handlers do this. `parts.rows` is no longer passed.

## Changes (2026-12-14, Server Info views)

The host fix branches (`data-fix-path`, `data-recover-gpu`, `data-aspm-off`, `data-copy-cmd`, `data-dismiss-hint`), the Intel driver branch (`data-install-drivers`, `data-copy-driver-cmd`) and the fit test branch are gone: the GPU and CUDA cards, the [DriverInstallPanel](diagnostics/DriverInstallPanel.md) and the fit test are views whose handlers do this. The Models card's branches (directory, rename, `data-runtime-action`, the change and keydown listeners) went with its own view.

## Changes (2026-12-24)

It also routes the Image models card head's search button (`[data-open-image-search]`) to `parts.imageSearch.open()`.
`BUTTONS` maps each head button's selector to its part.
