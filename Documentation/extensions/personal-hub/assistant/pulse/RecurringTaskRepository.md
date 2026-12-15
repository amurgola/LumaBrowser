# RecurringTaskRepository

`extensions/personal-hub/assistant/pulse/RecurringTaskRepository.js`

Plain queries over hub_assistant_recurring: the monthly task plans the pulse creates tasks from, the enabled ones, and noting the date of the last occurrence created.

Table: `hub_assistant_recurring`, rows as `RecurringTask`.

## Methods

- `listEnabled()`
- `listAll()`
- `markCreated(id, date)`: date: YYYY-MM-DD of the occurrence just created.
