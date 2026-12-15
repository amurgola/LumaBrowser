# MusicTryCard

`core/llm-server/ui/js/music-setup/MusicTryCard.js`

The Music "Try it" card: lyrics and style with AI drafting, Generate and Cancel, the status line ("Loading model…", "Switching model…", "Composing… Ns", "Failed: …") and an audio player for the returned WAV. A view built once, so typed lyrics survive repaints; the head badge goes through [CardHead](../setup-ui/CardHead.md).

The AI-fill boxes ([MusicAiAssist](MusicAiAssist.md)) move each text box into a view of their own, which the card's view then leaves alone. So the card hands its own variables to the assist as the model the boxes' values are mirrored into: `lyrics` and `style` hold what was typed or drafted either way. The gating reaches the boxes and their AI buttons through a `<fieldset>` disabled while the card is gated (borderless, so it adds nothing to the look). The player is an `<audio>` whose `src` is the `audioUrl` variable.

## Methods

- `paint()`; `startGeneration()`; `settled()`; `MusicTryCard.statusText(busy, genState)`; `MusicTryCard.gateText(ready, runtime)`; `MARKUP`.

## Globals

Uses `URL.createObjectURL` / `revokeObjectURL`, `atob`, `Blob`.
