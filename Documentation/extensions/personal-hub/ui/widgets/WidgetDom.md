# WidgetDom

`extensions/personal-hub/ui/widgets/WidgetDom.js`

Time helpers the Hub's Dashboard widgets share (the name is kept from when it
also built elements; the views draw through ResonantJs now). Self-contained on
purpose: widget files are served to the Dashboard page alone
(`/llm-ui/ext/personal-hub/...`), so they import nothing from `ui-kit` or
`core`.

## Methods (static)

- `relativeTime(iso, now)`: `just now`, `5 min ago`, `3 h ago`, `2 d ago`;
  `''` when unparseable.
- `formatTime(iso)`, `formatTimeRange(start, end, allDay)` (`All day`,
  `09:30 to 10:00`), `formatDate(iso)` (`Oct 8`).
- `dayKey(iso, now)`: the local `YYYY-MM-DD` of a time (today when `iso` is
  null); `dayLabel(dayKey, now)`: `Today`, `Tomorrow`, `Yesterday`, else
  `Wed, Oct 8`. Tomorrow and Yesterday are the calendar days next to today
  (`shiftDay`), not today plus or minus 24 h, which named the wrong day for
  an hour after a 23-hour daylight-saving day.
- `shiftDay(dayKey, days)`: the calendar day `days` after (or before) a
  `YYYY-MM-DD` day; the People timeline steps by it too.
