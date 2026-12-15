# PanelStatus

`core/on-demand/ui/PanelStatus.js`

Words the panel's status as values of [OnDemandPanel](OnDemandPanel.md)'s view; `view` is
`{ state, voiceState, hasVoice, streaming, speak }`.

## Methods

- `PanelStatus.voice(view)` -> `{ micState, micTitle, liveClass, speakPressed, speakShown }`: the mic button's
  `data-state` and tooltip, the Live badge's `on` / `busy` classes, the speaker's `aria-pressed` and whether it shows
  (only with TTS).
- `PanelStatus.hintFor(view)` -> `{ text, warn }`: no model (warn), working,
  no speech model, then per voice state.
