# FocusTimer

`extensions/personal-hub/ui/focus/FocusTimer.js`

What the focus screen says about time, kept still on purpose: the clock time the running interval ends, `Break at 10:25` while working and `Back to work at 10:30` on a break. It does not change for the whole interval: no seconds, no countdown, no progress, no colour that shifts as time runs down. Once the interval's time has come and its cue played (`session.intervalEndedAt` set), the line changes once to a standing invitation: `Break when you are ready` (`BREAK_READY`) while working, `Back to work when you are ready` (`WORK_READY`) on a break. The state does not change; the user moves on when ready. `isOver` tells the page when an interval's time is over and not yet marked.

## Methods

- `static line(session)`, `static endsAt(session)`, `static isOver(session, now)`, `static clock(date)`.
