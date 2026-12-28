# WakeChime

`core/on-demand/ui/wake/WakeChime.js`

The two sounds of a wake session, for someone who is not looking: two rising notes when the phrase was heard, two
falling ones when the session is over.

## Methods

- `new WakeChime(scheduler)`: the session's [PcmScheduler](../../../llm-server/ui/js/voice/PcmScheduler.md), whose
  audio context plays the notes through [IdleCue](../../../llm-server/ui/js/voice/IdleCue.md)`.note`.
- `heard()`, `over()`. A chime that cannot play is skipped.
