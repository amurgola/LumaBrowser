# AutoQuestionViews

`core/llm-server/ui/js/wizard/AutoQuestionViews.js`

Automatic Setup's questions: `image(wizard)` and `music(wizard)`, each a `questions` pane ([WizardPanes](WizardPanes.md)) of two choice cards. Answering image goes to the music question unless music is not offered (Mac), then to the plan; each answer drops a cached plan.

## Methods

- `AutoQuestionViews.imagePane(current, pick, { title?, note? })`, `AutoQuestionViews.musicPane(current, pick, { title? })`: the two question panes (keys `autoImage`, `autoMusic`) with the current answer marked; `pick(value)` runs on a click. The first-run window's Automatic step asks the same two questions with these panes.

## Globals

None.
