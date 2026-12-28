# CodeSetup

`extensions/code-mode/ui/CodeSetup.js`

Code mode's setup form (the mode's `openSetup` hook). It opens the schema the
mode declares ([CodeModeDescriptor](../CodeModeDescriptor.md)`.SETUP_SCHEMA`,
handed over as `ctx.setupSchema`) with "Open a project folder" chosen and the
folder new projects go in already filled in. Submitting does the work of the
chosen start before the conversation exists, so a refusal is shown in the form
and the rest of the mode only ever sees a project folder that exists or an
extension brief.

| Chosen | Submitting | The conversation's setup |
|---|---|---|
| Open a project folder | checks the folder exists | `{ kind: 'project', projectPath, task }` |
| Create a new project | creates `location/projectName` and remembers `location` | `{ kind: 'project', projectPath, task }` |
| Build a new LumaBrowser extension | nothing | `{ kind: 'build', task, name? }` |

Only the fields of the chosen start are kept: a path typed before switching to
"Build" never reaches the setup. `task` may be empty for a project; the chat
mode then opens the folder in the editor instead of sending a prompt
([CodeChatMode](CodeChatMode.md)).

## Methods

- `new CodeSetup(registry, { projects = CodeProjectsApi, storage = localStorage })`:
  `registry` is `window.LumaChatExt` (`openSchemaInline`); the rest are test
  seams.
- `open(api, ctx)`: resolves the setup, or `null` on Cancel. `ctx` is the
  setup hook's context (`setupSchema`, `setupHost`). The form's `resolve`
  option ([SchemaCard](../../../core/llm-server/ui/js/chat-ext/SchemaCard.md))
  runs the table above.

## Where a new project starts out

The folder the last project was created in (`localStorage`
`luma.code.projectsDir`), else the host's default
([CodeProjectsApi](CodeProjectsApi.md)`.home()`), else empty, and the user
picks.
