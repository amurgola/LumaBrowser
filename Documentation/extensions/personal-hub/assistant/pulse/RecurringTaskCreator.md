# RecurringTaskCreator

`extensions/personal-hub/assistant/pulse/RecurringTaskCreator.js`

Creates the board tasks of the recurring plans at each pulse tick. For every enabled plan (RecurringTaskRepository `listEnabled`) and every due occurrence from [RecurringSchedule](RecurringSchedule.md) it creates one task through the task store (origin Recurring, the plan's title and context, due at 23:59 local on the occurrence date) and records the occurrence with `markCreated`, so each occurrence is created once, across restarts too.

## Construction

`constructor({ recurring, tasks, settings })`: RecurringTaskRepository, AssistantTaskStore, AssistantSettingsRepository (the time zone).

## Methods

- `createDue(moment)` -> `[taskId]`: the tasks created on this tick.
