# WakeSession

`core/on-demand/ui/wake/WakeSession.js`

One "Hey Luma" session, heard and answered out loud. Built on the Live panel's voice loop
([OnDemandVoice](../voice/OnDemandVoice.md), with `minWords: 1` so "yes" and "stop" count) over the shared
[WakeMic](WakeMic.md).

## Methods

- `new WakeSession({ api, win, mic, hooks?, parts? })`: hooks `onEnd()` and `onState(voiceState)`; `parts` (tests)
  `{ player, detector, now }`. `state` is the voice loop's.
- `begin(frames)` plays the chime, starts the voice loop and captures from `frames`, the part of the utterance
  already heard.
- `handleChatEvent(evt)` takes `delta`, `done` and `error` of the session's current request only.
- `end()` aborts a running reply, stops the voice, plays the closing chime and calls `onEnd`; once.
- Statics: `QUIET_MS` (8000), `FAILED_LINE`.

## Behaviour

- An utterance is read by [WakeTranscript](WakeTranscript.md): a stop phrase ends the session, an empty request is
  declined and listening goes on, anything else is a turn. The first turn starts the conversation; later ones carry
  its id. Requests are sent one at a time, so one spoken before the first was answered waits for the conversation
  the first one started instead of starting a second.
- Talking over a reply aborts it.
- The session also ends after 8 s of listening with nobody speaking, and when speech recognition or the microphone
  fails. Time spent thinking or speaking does not count.
- While waiting for a reply the [IdleCue](../../../llm-server/ui/js/voice/IdleCue.md) sounds. A failed turn is said
  ("Sorry, that did not work."), since nobody is reading an error line.

## What is said over a reply

The voice loop is created with `talkOver: false`: while a reply is awaited or spoken (`busy`) it ignores the
microphone, because this microphone hears the room and the reply itself and a sound must not cut the reply short. The
[WakeController](WakeController.md) hands every frame of that time to `hearOver(frame)`, where a
[SpokenWakeCheck](SpokenWakeCheck.md) without early looks transcribes each utterance when it ends. Each transcript is
then read, in this order:

1. Most of its words are in the reply so far ([WakeTranscript](WakeTranscript.md)`.echoes`): the reply coming back
   through the microphone. Dropped.
2. A plain stop (`cutsOff`: "Luma, stop", "never mind"): the session ends. "Thanks" and "okay" do not count here;
   recognition writes them for stray sounds too easily.
3. It opens with "Hey Luma": the reply is dropped and what follows the phrase is the next request.
4. Two words or more of anything else: `wake.judge({ heard, reply, request })` asks
   [WakeInterruptionJudge](../../../wake-word/WakeInterruptionJudge.md). Yes drops the reply and sends the words as
   the next request; no, an error, or an answer that arrives after the reply is over changes nothing.
5. One stray word: dropped.

`interrupt({ stop, frames })` is the spotter's way in: "Luma, stop" ends the session, "Hey Luma" drops the reply and
captures the request from `frames`. After a reply the loop waits 400 ms before listening, so the reply's tail in the
room is not taken for an answer.

The first real session (2026-12-27) showed why: a three-turn exchange took 16 seconds, with "Yeah." captured while
the previous answer was still being spoken, and the last answer was cut off unheard.
