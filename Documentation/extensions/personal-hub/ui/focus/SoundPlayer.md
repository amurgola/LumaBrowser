# SoundPlayer

`extensions/personal-hub/ui/focus/SoundPlayer.js`

The focus screen's three cues, synthesised with the Web Audio API (no sound files), each rounded at both ends so nothing clicks:

| Id | Cue | Sound |
|---|---|---|
| `break-in` | a break-in (Interrupt, OverdueDelegation) | a clear rising pair (D5 then A5, triangle) played twice, about 1.1 s |
| `ruling` | a needed ruling (any other Now card) | one falling two-note chime (E5 then C5, sine), about 1 s |
| `interval` | a Pomodoro interval boundary | a single soft low bell (G4, sine), quiet, 1.4 s decay |

`play(soundId)` takes the user's id for a cue (`AssistantSettings.soundFor`); `''` or an unknown id plays nothing. `unlock()` resumes a suspended audio context (the page calls it on every key).

## Methods

- `new SoundPlayer(win)`; `play(soundId)` -> whether it played; `unlock()`.
