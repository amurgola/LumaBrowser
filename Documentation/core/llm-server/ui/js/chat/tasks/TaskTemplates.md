# TaskTemplates

`core/llm-server/ui/js/chat/tasks/TaskTemplates.js`

The ResonantJs templates the scheduled-task and trigger views and their menus
share: a `.cm-sched-btn` action button, a `.cm-menu` item, a schedule fact, a run
kind chip and a run row (a `<details>` with a summary line and a body of typed
parts). The runs, versions, deliveries and memory sections are all drawn from
the run row.

## Members

- `TEMPLATES`: `taskButton`, `taskMenuItem`, `taskFact`, `runKind`, `runRow`,
  and the body parts `runPart` (a line with its class), `runPart:event`,
  `runPart:pre`, `runPart:html` (sanitised markdown) and `runPart:tools` (a row
  of buttons), chosen by each part's `kind`.
- `TRANSFORMS.taskFace`: an entry's icon (a `ChatIcons` name) then its text,
  escaped.
- `line(cls, text)`, `tools(buttons)`: body parts.
- `button(act, icon, text, extra?)`: a button entry with every property the
  template reads (`primary`, `disabled`, `busy`, `title`, `decision`). A button
  carries `data-act` (and `data-decision`) for tests.
