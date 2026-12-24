# SuggestionText

`core/text-editor/suggestion/SuggestionText.js`

Turns a model's reply into text the editor can insert at the cursor.

## Methods

- `SuggestionText.clean(reply, textBeforeCursor)` -> the continuation, or `''`. In order:
  - `stripWrapping`: drops `<think>` blocks, a code fence and quotes around the whole reply; keeps a leading space.
  - `saysNothing`: the `NO_SUGGESTION` marker (`<none>`) anywhere in the reply, or words about the task ("the
    sentence is complete, so I will reply with nothing"), give `''`. A model told to "reply with nothing" often
    wrote that sentence into the editor instead (2026-12-09).
  - `dropEcho`: a reply holding the text's last 40 characters is cut after them (a whole repeated sentence); otherwise the longest overlap with the end of the text that starts on a word boundary is cut (`Hello wor` + `world` gives `ld`; `rld` is left alone), with a space the reply puts before the repeated word (`and` + ` and fix it` gives ` fix it`). Failing both, a half typed word finished without its first letters is joined: at least 3 letters shared between the end of the typed word and the start of the reply's first word are cut (`unbel` + `believable` gives `ievable`).
  - `restatesSentence`: a reply that did not echo the end of the text but opens with the first three words of the
    sentence being written (or the one just ended) is that sentence rewritten, and gives `''` ("I went to the
    store." answered by "I went to the store and bought some milk.").
  - `firstLine`, `toSentenceEnd`: one line, up to the first sentence end (a closing quote or bracket stays; `3.5` is not an end, nor is the period of an abbreviation such as `Mr.` or `e.g.`, of an initial as in `J. K. Rowling`, or one that runs on into a lowercase word as in `etc. and`).
  - `spaceBetween`: after a typed space the reply's leading space goes; after an echo the reply's spacing is kept; otherwise a reply that starts with a word after a word or punctuation gets a space (a no-echo reply is taken as a new word).
  - capped at 240 characters.

- `SuggestionText.isFinished(reply, textBeforeCursor)` -> true once the reply so far holds everything `clean` will keep, so [SuggestionTool](SuggestionTool.md) can stop the model: the marker, a second line, text past the end of the sentence, or more than 240 characters. Never while the reply may still be repeating the writer's text (`mayStillEcho`: all of it is found in the text's last 600 characters; cut there, the repeat would be taken for the suggestion) or is inside an open `<think>` block.

## Measured (2026-12-23, Qwen3.8-27B on Basalt)

`node tmp/text-editor-probe/variants.js http://127.0.0.1:8080 current 3` and `halfwords.js`: 46 of 48 sample sentences got a suggestion (7 of 16 before the worked examples in [PlainTextSuggestion](PlainTextSuggestion.md)), 40 of 40 half typed words joined right, about 145 ms each. The model ends its reply by itself, so the early stop saved nothing there; it guards against models that write on.
