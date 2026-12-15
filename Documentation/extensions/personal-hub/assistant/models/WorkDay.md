# WorkDay

`extensions/personal-hub/assistant/models/WorkDay.js`

One working day of the user's week: the weekday (0 is Sunday) and the start and end of work as HH:MM local times (end after start).

## Fields

- `day`: `number(1)`
- `start`: `text('08:00')`
- `end`: `text('17:00')`

## Construction

`constructor(values = {})`

## Methods

- `static requireClockTime(value, label)`: value when it is an HH:MM time, else throws naming label.
- `static minutesOf(clockTime)`: Minutes after midnight of an HH:MM time.
