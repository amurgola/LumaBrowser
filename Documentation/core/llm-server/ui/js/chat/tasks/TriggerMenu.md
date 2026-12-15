# TriggerMenu

`core/llm-server/ui/js/chat/tasks/TriggerMenu.js`

The menu on a Triggers sidebar row and on a trigger's runs-view title: View runs,
Edit trigger, Pause/Arm (a refusal shows on the item) and Delete (its webhook
URL stops working; the setup chat stays). Drawn by [RunsMenu](RunsMenu.md);
a refusal is written onto the entry and the menu closes after 2 s.

## Methods

- `open(event, trigger)`.
