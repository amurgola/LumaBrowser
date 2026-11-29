# TtsNoiseCases

`tools/tts-noise/TtsNoiseCases.js`

The input matrix of the `probe:tts-noise` command ([TtsNoiseProbeCli](TtsNoiseProbeCli.md)). Each case is
`{ id, group, text, control }`: the control is the same words without the suspect character or shape, so a burst
the case has and the control lacks belongs to the suspect. Wordless cases have `control: null` and should be
silent.

## Methods

- `TtsNoiseCases.list()` -> 58 cases in four groups:
  - `end-*` (after sentence end, 17): `Then it looked at the bird outside` followed by a terminator and what an LLM
    reply can leave after it (closing quotes and brackets, `. ;`, `. -`, `. :`, `. *`, `. .`, a quote after an
    ellipsis); the control keeps only the terminator.
  - `wordless-*` (13): a request that is only punctuation (`;`, `)`, `"`, `...`, the ellipsis character).
  - `inline-*` (23): symbols inside a sentence (`; : ( ) [ ] { } / \ & % + = < > _ | ~ ^ # @ *`, currency, degree,
    Cyrillic, CJK, a stray quote, a full stop inside brackets or quotes) against a comma or the plain words.
  - `shape-*` (5): list numbering, a lone number, one short word, a leading semicolon, and a 95 word sentence
    joined by semicolons against the same one joined by commas (sherpa's token limit split).
- Non-ASCII characters are built from code points.
- Static `BASE`: the sentence the `end-*` cases share.
