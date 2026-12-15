# TimeWindows

`extensions/personal-hub/assistant/time/TimeWindows.js`

The assistant's clock reading, shared by the priority engine (A) and the pulse (F) so both see the same week: which TimeWindow a moment falls in by the user's WorkHours (inside work hours, after hours, weekend), the local date and time of a moment in a time zone, and the next moment one of a list of HH:MM clock times comes round (the next digest slot). Time zones are IANA names; an empty one is the computer's own zone. Pure: no stored state.

## Methods

- `static windowAt(moment, workHours)`: The TimeWindow of a moment (a Date or ISO string) for workHours (a WorkHours or plain object).
- `static localParts(moment, timeZone = '')`: { year, month (1 to 12), day, weekday (0 is Sunday), hour, minute } of a moment in a time zone.
- `static zonedTime({ year, month, day, hour = 0, minute = 0 }, timeZone = '')`: The Date of a local date and time in a time zone.
- `static nextClockTime(after, clockTimes, timeZone = '')`: The first moment strictly after `after` whose local time is one of clockTimes (HH:MM), or null for an empty list.
- `static nextWorkDayStart(after, workHours)`: The Date work starts on the first working day after the local day `after` falls on (tomorrow, or Monday from a Friday with the default week), in the work hours' own time zone. A week with no working day answers tomorrow at 08:00 (`FALLBACK_DAY_START`). Used by [TomorrowReminder](../pulse/TomorrowReminder.md).
