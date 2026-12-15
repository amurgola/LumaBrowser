# DebriefState

`extensions/personal-hub/assistant/models/DebriefState.js`

Where a held item stands: held for a boundary, shown in a debrief, answered, moved into a digest, or superseded (a later decision replaced the one that held it, or another entry of the same conversation stands for it, its `coveredBy`; either way it is never shown and never digested).

## Values

`Held`, `Shown`, `Answered`, `Digested`, `Superseded` (added by the section 9 fixes)
