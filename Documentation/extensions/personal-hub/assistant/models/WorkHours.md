# WorkHours

`extensions/personal-hub/assistant/models/WorkHours.js`

The user's working week: the IANA time zone it is read in (empty: the computer's own zone) and one WorkDay per working weekday. The product default is 8:00 to 17:00, Monday to Friday. A weekday with no WorkDay is a day off, so with the default Saturday and Sunday are the weekend.

## Fields

- `timeZone`: `text('')`
- `days`: `listOf(WorkDay)`

## Construction

`constructor(values = {})`

## Methods

- `dayOf(weekday)`: The WorkDay of a weekday (0 is Sunday), or null for a day off.
