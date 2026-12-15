# AssistBox

`core/llm-server/ui/js/chat-ext/AssistBox.js`

The AI-fill button put around a text box that is already on a page
(`LumaChatExt.attachAssist`, the Music page's lyrics and style): a
[ResonantView](../resonant/ResonantView.md) of its own, drawn in a
`div.cm-xassist-host` where the box stood, with the box moved inside its
`.cm-xassist-wrap` beside the rail (FieldTemplates `ASSIST_RAIL`) and the
`.cm-xassist-status` line below. The box stays the caller's: the draft is
written into its value and `model[field.key]`, and it is read-only while a
draft streams in. The work is [AssistField](AssistField.md)'s.

## Methods

- `new AssistBox(input, field, { api, model, rootModel, siblingModel }).attach()`
  returns the box; `field: { key, assist, assistClean?, assistTitle? }`.
- `settled()` resolves once the box shows every change made so far.
