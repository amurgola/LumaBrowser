# WritingHelp

`core/llm-server/ui/js/editor/WritingHelp.js`

Writing help for the plain text boxes of a page: a textarea or input the page already has gets the app's [TextEditor](TextEditor.md) where it is (`TextEditor.enhance`), with the `suggestion` and `selection` features and the `suggestion` and `rewrite` tools. It is the one way a page gives its own boxes the editor: the chat's [ComposerEditor](../chat/composer/ComposerEditor.md) attaches by hand, and the chat page ([LlmTabPage](../page/LlmTabPage.md)) and the Dashboard ([DashboardPage](../../../../dashboard/ui/js/DashboardPage.md)) watch their documents.

## Marking a field

```html
<textarea data-writing-help="Task message" data-writing-prompt="The text is a message the writer adds to a work task."></textarea>
```

- `data-writing-help` (`LABEL_ATTRIBUTE`): what the box is for, in a few words. It names the box to the model (the context's initiator label).
- `data-writing-prompt` (`PROMPT_ATTRIBUTE`), optional: what the text is and how to continue it.

An add-on needs no import: it marks its field, and the page that shows it does the rest. On a page that is not watched (the browser's Settings window, which is not served by the gateway) a marked field stays plain.

## Behaviour

- A watched document builds nothing until a marked field takes the focus (`focusin`), so a page with hundreds of boxes (every chat turn has an edit box) pays only for the ones written in.
- A field is touched only once the app's editor service has answered ([EditorClient](EditorClient.md)`.capabilities`): where it cannot be reached, or ResonantJs is not loaded, the field stays plain. With the AI help off the editor is there and offers nothing.
- A field gets one editor. The editor of a field no longer on the page is destroyed the next time any field is attached.
- The field keeps its own keys: a key the page already took (its Enter to send, its Escape to close) is not the editor's.

## Methods

- `WritingHelp.shared()`: the page's one instance.
- `constructor({ client } = {})`: `client` an [EditorClient](EditorClient.md), the page's shared one when left out.
- `attach(field, about = {})` -> the editor, or `null` where the field stays plain. `about`: `{ label, prompt?, initiator?, features? }`; the initiator is `{ kind: 'field', id: '', label }` unless the owner gives its own, and `features` are the owner's own [EditorFeature](EditorFeature.md) instances.
- `editorOf(field)`, `detachAll()`.
- `watch(root)` -> a function that stops watching.
- `LABEL_ATTRIBUTE`, `PROMPT_ATTRIBUTE`, `FEATURES`, `TOOLS`.

## Where it is on (2026-12-23)

The chat composer and the edit boxes of sent messages and replies (by hand, with the conversation as context), the chat's quick prompt, the Dashboard's task prompt, and the Hub's task message, hand-off message and contact notes (by attribute).

## Status listener (2026-12-24)

`attach(field, about)` takes `about.onStatus(status, detail)`, handed to the editor as its `onStatus` option, for an
owner that sizes or labels its box by what the editor is doing (the IDE page's prompt box grows for a wrapped
suggestion and says Tab takes it).
