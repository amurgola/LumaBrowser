# SignalNature

`extensions/personal-hub/assistant/models/SignalNature.js`

What one message of a machine source stands for: the state of a system (an uptime alert, a platform alert, a check reporting in), which can confirm an outage alone, or one event among many (an exception feed, a development log), which is evidence that an error happened and never an outage by itself. Workstream I fills it in at intake from the source tag; triage (B) reads it. Whether many events together mean wider scope is correlation's judgement (J, AssessScope), never a count.

## Values

`State`, `Events`
