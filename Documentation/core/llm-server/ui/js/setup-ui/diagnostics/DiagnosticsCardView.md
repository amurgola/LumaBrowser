# DiagnosticsCardView

`core/llm-server/ui/js/setup-ui/diagnostics/DiagnosticsCardView.js`

The frame every Server Info card shares: a ResonantView on the card body with its loading line (spinner), its error line and the card's own markup (shown while `ready`), plus the pill in the card head through [CardHead](../CardHead.md). Mounted on first use; it clears the body's `luma-muted` class and the "Loading…" text the page starts with.

## Methods

- `new DiagnosticsCardView(doc, { bodyId, pillId, markup, templates, state, handlers })`: `state` lists every variable the markup reads, as when empty.
- `loading()`: the spinner. `fail(message)`: the message in place of the content; the pill keeps its words.
- `show(pill, values)`: `pill` is `{ text, tone }`; `values` the card's variables (`ready: false` with an `error` shows the card's own failure, such as a probe that found nothing).
- `hasContent()`: true once the card shows data or an error, so a refresh keeps it until new data arrives.
- `state()`: the live variables (a host fix writes its status on the entry it acts for). `settled()` (tests).

## Globals

Reads the card's elements by id.

## Changes (2026-12-14)

The loading line is [SetupTemplates](../SetupTemplates.md)`.CARD_LOADING` (it was `DiagnosticsCardView.LOADING`),
shared with the Frameworks and Models directory cards.
