# AssistantProfile

`extensions/personal-hub/assistant/models/AssistantProfile.js`

A user's assistant profile as a file the assistant can import (P8: one person's answers are data, never code): the format marker and version, a label, settings (any AssistantSettings fields; the rest keep their defaults), the context order (context names, first is ranked highest), the people rulings refer to, the rulings (with context names and person keys where the Hub has ids), recurring tasks (with a context name), and free notes (for answers that are behaviour rather than rulings). Constructing one validates the whole file, including that every context a ruling or task names is in the context order and every person key exists.

## Fields

- `format`: `requiredText()`
- `version`: `number(AssistantProfile.VERSION)`
- `label`: `text()`
- `settings`: `object()`
- `contextOrder`: `listOf()`
- `people`: `listOf(ProfilePerson)`
- `rulings`: `listOf(Ruling)`
- `recurringTasks`: `listOf(RecurringTask)`
- `notes`: `object()`

## Construction

`constructor(values = {})`

## Methods

- `assistantSettings()`: The settings the profile gives, over the product defaults.
