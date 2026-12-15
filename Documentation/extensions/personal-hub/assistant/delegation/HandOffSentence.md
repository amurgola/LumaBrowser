# HandOffSentence

`extensions/personal-hub/assistant/delegation/HandOffSentence.js`

Reads a hand-off said in one sentence ("I've reached out to Dana, keep an eye out for a response in the next thirty minutes, and if it doesn't come back let me know immediately"): who has the work (one of the Hub's contacts), how they were asked, when to check back and whether the user wants to hear at once if no answer comes. Deterministic: what it cannot find for certain is listed as missing, so the assistant asks for that one thing instead of guessing. Voice capture is not here; it takes the sentence as text.

## Rules

- **Who**: a contact whose full name appears as whole words wins; else the one contact whose first name appears. Two contacts matching the same name, or none, is missing.
- **How**: "I've / I have / I already / I just" with reached out, asked, told, messaged, pinged, emailed, texted, called, sent, handed, passed, gave or assigned is `WatchOnly`. Ask, tell, reach out to, message, ping, email, text, have, get, send this to, hand this (off or over) to, pass this to, give this to or delegate to, followed by the person's first name, is `ReachOut`. Neither is missing; already-asked wins when both appear.
- **When**: a duration through [TimeWords](TimeWords.md) (minutes from now), else a clock time (the next time the clock reads it, in the user's zone). Neither is missing.
- **Hear at once**: immediately, right away, at once, straight away, asap, as soon as, interrupt me, right then.

## Methods

- `static read(sentence, people)`: people are `[{ id, name }]`. -> `{ contactId, personName, mode, minutes, clockTime, returnNow, missing }`, `missing` a list of `person`, `mode`, `time`.
- `static candidates(text, people)`: everyone the text names, by the Who rule (the people named by full name when any is, else those whose first name it holds), in their given order. `read` takes the one candidate when there is exactly one; [HandOffPeople](HandOffPeople.md) uses it for a name typed on the "Who should take this?" card.
