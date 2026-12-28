# ModelCardReader

`core/llm-server/models/ModelCardReader.js`

Asks the set language model to read a model card for the sampler settings its
author recommends, for the settings the plain reading
([ModelCardSampler](ModelCardSampler.md)) could not settle: a card that gives
one temperature for thinking mode and another without, or one that writes its
advice as prose.

## Methods

- `new ModelCardReader({ llm, slotId?, timeoutMs? })`: `llm` is the app's
  LLMService. Registers the slot `llm-server.model-card-reader` ("Model card
  reader"), so the default model answers unless the slot is bound to another
  one in settings. Without an `llm` nothing is ever read.
- `available`: true when a model can be asked.
- `read({ repoId, card })`: resolves override fields (`temperature`, `topP`,
  `topK`, `minP`, `repeatPenalty`, `presencePenalty`) for the card's unsettled
  settings only. `{}` when the card leaves nothing unsettled (the model is
  then never asked), no model is set, the call fails or the reply holds no
  usable JSON.
- `ModelCardReader.settings(reply, passages, fields)`: the reply's values for
  the given fields; `userPrompt(repoId, passages)`; `SYSTEM`.

## How a reply is trusted

Only the passages around a mention of a setting are sent
(`ModelCardSampler.passages`), never the whole card. The model answers one
JSON object in `generation_config.json`'s names, read leniently
([ReplyJson](../../text-editor/ReplyJson.md): reasoning and code fences are
tolerated) and range-checked by `ModelCardSampler.fromGenerationConfig`. A
value that is not written in the passages is dropped, so the model cannot
invent, average or adjust one. For a card with a thinking set and a
non-thinking set the prompt asks for the thinking set, unless the card says
thinking is off by default; for a range, the recommended value inside it or
its lower end.

The call sends no reply limit: a model that reasons first needs room to finish
(a 9B model spent about 600 tokens thinking before its answer on one card).
