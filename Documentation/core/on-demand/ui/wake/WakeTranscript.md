# WakeTranscript

`core/on-demand/ui/wake/WakeTranscript.js`

Reads what speech recognition wrote during a wake session: the request without its wake phrase, and whether the user
said they are finished. Pure functions.

## Methods

- `WakeTranscript.command(text)`: what follows "Hey Luma" when it begins within the first 48 characters
  (`WAKE_WITHIN`), or what follows the name alone when the name is the first word ("Luma, stop the music");
  otherwise the whole text, so "tell me more about Luma" stays a request about Luma. Spellings recognition produces
  ("Hey Lumuth.", "Looma") count as the phrase. Empty when nothing follows it.
- `WakeTranscript.opensWithPhrase(text)`: whether "Hey Luma" begins within the first 48 characters. The name alone
  does not count. It is what makes a transcript a wake.
- `WakeTranscript.isStop(text)`: true when the whole utterance is one of `STOPS` ("stop", "we're good", "thanks",
  "never mind"), also with opening or closing words around it ("Luma, stop", "okay, we're good"). "Stop the music" is
  a request.

Case, punctuation and apostrophes do not matter to `isStop`.

## Over a reply, and "Okay Luma"

- The phrase also reads "Okay, Luma" (the spotter wakes on it, and recognition wrote a second "Hey Luma" that way for
  a first real voice), so `command('Okay, Luma.')` is empty and `opensWithPhrase` is true for it.
- `WakeTranscript.echoes(heard, reply)`: at least `ECHO_SHARE` (0.6) of the heard words are in the reply, meaning the
  microphone heard the reply. Nothing heard counts as an echo.
- `WakeTranscript.cutsOff(text)`: a stop phrase that says so plainly (`CUTS`: stop, quiet, cancel, never mind, forget
  it). Polite endings do not cut a reply off.
- `WakeTranscript.wordCount(text)`: words without punctuation.
