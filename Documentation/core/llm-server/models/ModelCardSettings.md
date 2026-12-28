# ModelCardSettings

`core/llm-server/models/ModelCardSettings.js`

Finds the sampler settings recommended for a model on the Hub.

`find(repoId, { client, signal, maxRepos, reader })` asks, in each repo, the
model card first and `generation_config.json` second; the first source that
recommends anything is the answer, taken whole. A repo that says nothing is
followed to its `base_model` only when it is a repackaging of it
(`ModelCardSampler.isRepackaging`), at most `MAX_REPOS` (4) repos: a GGUF repo
or a Basalt pack leads to its source, a fine-tune never leads to what it was
tuned from (a roleplay tune of Mistral Small would otherwise get Mistral's
0.15). The source is the first base the card lists: a pack that bundles a
drafter lists the drafter's source after it, and that is another model.

`reader` (a [ModelCardReader](ModelCardReader.md), optional) is asked where
the plain reading falls short:

- a card that answers in part (Qwen-style cards settle `top_k` but give two
  temperatures) is topped up with what the reader settles for the settings
  that card leaves unsettled; the plain values always win;
- when no repo answered at all, each card that was seen is read, nearest repo
  first, and the first one the reader gets anything out of is the answer.

A `generation_config.json` still answers before any reading of cards further
down the chain. A reader that fails counts as having read nothing.

Resolves `{ settings, source: { kind, repoId }, text }` or `null`; `kind` is
`card`, `generation_config` or `card_reading` (the reader supplied at least
one value, and `text` then ends ", read by your language model"). Never
throws; an unreachable Hub is "nothing found", and the app's defaults stand.
