# TimeWords

`extensions/personal-hub/assistant/delegation/TimeWords.js`

Reads the times people say when they hand work off or set a check-back: a duration ("thirty minutes", "2 hrs", "half an hour", "an hour and a half", "a couple of hours", "a day") or a clock time ("by 4 pm", "at 15:40", "9:30am", "noon", "midnight"). Deterministic and pure: it never guesses; a phrase it cannot read gives null. Used by [HandOffSentence](HandOffSentence.md) and by [DelegationService](DelegationService.md) for a time typed on a check-back question.

## Methods

- `static durationMinutes(text)`: minutes in the first duration the text names, or null.
- `static clockTime(text)`: the first clock time as `HH:MM` (24 hour), or null. A bare number counts only with am or pm, minutes, or after "by", "at", "until" or "till"; durations are removed first so "in 2 hours" is never a clock time.
