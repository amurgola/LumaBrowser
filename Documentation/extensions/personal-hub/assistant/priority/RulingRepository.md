# RulingRepository

`extensions/personal-hub/assistant/priority/RulingRepository.js`

Plain queries over hub_assistant_rulings: the rubric as data (P7), with its conditions as JSON. The enabled rulings, those of one origin, and swapping every ruling of one origin at once (a profile imported again).

Table: `hub_assistant_rulings`, rows as `Ruling`.

## Methods

- `listEnabled()`
- `listAll()`
- `byOrigin(origin)`
- `replaceOrigin(origin, rulings)`: Replaces every ruling of one origin with rulings (all of that origin); returns them as stored.
