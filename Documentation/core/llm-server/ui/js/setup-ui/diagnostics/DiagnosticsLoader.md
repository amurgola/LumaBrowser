# DiagnosticsLoader

`core/llm-server/ui/js/setup-ui/diagnostics/DiagnosticsLoader.js`

The Setup load: the cached snapshot first, loading lines only on never-painted cards, fresh diagnostics, then runtimes, models, defaults, API security and the launch plan in dependency order.

## Methods

- `load({ force }?)`: `force` (Refresh) re-runs the heavy host probes; otherwise main serves its cached snapshot. The Server Info cards are drawn by a [DiagnosticsPainter](DiagnosticsPainter.md) (`painter`), which owns their views; the loader asks it for loading lines, errors and the host line. The Frameworks and Models directory cards (`CARDS`) are views too: the loader calls their `showLoading()` and `showError(message)`. Without the preload every card reads "llmDiagAPI not exposed: the preload script failed to load."; a failed request writes its error into every card. Fresh data is cached and updates [HostCaps](HostCaps.md). After the runtimes card, the [DriverInstallPanel](DriverInstallPanel.md) (`cards.drivers`, Linux) is rendered under the GPU card without blocking the model cards. After the cards, the [ApiServerBanner](ApiServerBanner.md) is refreshed (shown only while the REST gateway is not listening).

## Globals

Reads `document` by id and `window.localStorage`.

## Changes (2026-12-13, view bodies)

`VIEW_CARDS` names the card bodies a ResonantView draws (`runtimesBody`: the Frameworks card). The loader never writes a spinner or an error into such a body once its view is mounted, since that would take the view's elements away: a failed load calls the card's `showError(message)` instead, and the card shows it on its own error line and keeps its content for the next draw.

## Changes (2026-12-14, Server Info views)

The Server Info cards, the API Security card and the API server banner are views (one instance each, made in the constructor). `CARD_BODIES` (spinner and error written as markup) is down to `runtimesBody` and `modelsBody`, and `VIEW_CARDS` maps both, so the models body stops getting markup as soon as its card mounts a view with `showError`.

## Changes (2026-12-14, loading as a view state)

The loader writes no markup into any card body. `CARD_BODIES`, `VIEW_CARDS` and `LOADING_HTML` are gone; `CARDS`
names the two LLM cards, and each owns its loading state: [RuntimesCard](../runtimes/RuntimesCard.md) and
[ModelsCard](../models/ModelsCard.md) mount their view on the first `showLoading()` with `loading` on (the shared
[SetupTemplates](../SetupTemplates.md) `CARD_LOADING` line), turn it off on their first draw or error, and leave a
drawn card alone on a refresh.
