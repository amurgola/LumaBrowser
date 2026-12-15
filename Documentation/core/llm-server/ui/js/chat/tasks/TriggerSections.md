# TriggerSections

`core/llm-server/ui/js/chat/tasks/TriggerSections.js`

The lower sections of a trigger's runs view: Memory (Clear memory), Instruction
versions when there is more than one (Restore, re-arming a tested version
without a new test), Runs (Replay this event; the newest run expanded) and the
delivery log with outcome counts, which answers "why didn't it fire?" with each
refusal's reason and links to its run.

## Drawing

`MARKUP` and `TEMPLATES` are part of the [TriggerView](TriggerView.md) view;
every row is a `runRow` entry from [TaskTemplates](TaskTemplates.md). Versions
carry `.cm-ver` and `data-version`, deliveries `.cm-deliv`, the memory box
`.cm-mem`; a delivery's link to its run is a `data-act="open-run"` button.

## Methods

- `state({ t, runs, deliveries, deliveryCounts, versions })`: the sections' view
  state.
- `press(button, t, host)`: handles clear-memory, restore, replay and open-run;
  false for any other button.
