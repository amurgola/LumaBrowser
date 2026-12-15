# PulseClock

`extensions/personal-hub/assistant/pulse/PulseClock.js`

The pulse's reading of clock times in the user's zone, over [TimeWindows](../time/TimeWindows.md): which digest slot a moment falls after, whether it is the quiet night, and the calendar dates recurring tasks are created for. Pure and static; every method takes the moment it reads.

A digest time that does not exist on a day (the spring-forward gap) is moved forward by the gap; a time that happens twice (fall back) is the first one. So each slot exists exactly once a day.

## Methods

- `latestSlot(moment, clockTimes, timeZone)` -> `{ at, clock, date }`: the last slot at or before the moment (the day before included).
- `nextSlot(moment, clockTimes, timeZone)`: the first slot after it.
- `isLastOfDay(slot, clockTimes)`: whether that slot is the day's last.
- `isQuietNight(moment, clockTimes, timeZone)`: after the last slot of the day by more than `LATE_GRACE_MINUTES` (5), until the morning slot.
- `localDate(moment, timeZone)`, `clockText(moment, timeZone)`: `2030-01-31`, `17:00`.
- `momentOf(dateText, clockTime, timeZone)`: the instant of a local date and time.
- `daysBetween`, `addDays`, `weekdayOf`, `daysInMonth`, `dateText`, `parseDate`, `shortDate` (`Mar 4`): plain date arithmetic on `YYYY-MM-DD` text.
