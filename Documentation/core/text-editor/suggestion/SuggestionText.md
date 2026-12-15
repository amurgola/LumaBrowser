# SuggestionText

`core/text-editor/suggestion/SuggestionText.js`

Turns a model's reply into text the editor can insert at the cursor.

## Methods

- `SuggestionText.clean(reply, textBeforeCursor)` -> the continuation, or `''`. In order:
  - `stripWrapping`: drops `<think>` blocks, a code fence and quotes around the whole reply; keeps a leading space.
  - `saysNothing`: the `NO_SUGGESTION` marker (`<none>`) anywhere in the reply, or words about the task ("the
    sentence is complete, so I will reply with nothing"), give `''`. A model told to "reply with nothing" often
    wrote that sentence into the editor instead (2026-12-09).
  - `dropEcho`: a reply holding the text's last 40 characters is cut after them (a whole repeated sentence); otherwise the longest overlap with the end of the text that starts on a word boundary is cut (`Hello wor` + `world` gives `ld`; `rld` is left alone).
  - `restatesSentence`: a reply that did not echo the end of the text but opens with the first three words of the
    sentence being written (or the one just ended) is that sentence rewritten, and gives `''` ("I went to the
    store." answered by "I went to the store and bought some milk.").
  - `firstLine`, `toSentenceEnd`: one line, up to the first sentence end (a closing quote or bracket stays; `3.5` is not an end, nor is the period of an abbreviation such as `Mr.` or `e.g.`, of an initial as in `J. K. Rowling`, or one that runs on into a lowercase word as in `etc. and`).
  - `spaceBetween`: after a typed space the reply's leading space goes; after an echo the reply's spacing is kept; otherwise a reply that starts with a word after a word or punctuation gets a space (a no-echo reply is taken as a new word).
  - capped at 240 characters.
