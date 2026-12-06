# SiteSetupMode

`core/site-setup/SiteSetupMode.js`

The hidden `site-setup` chat mode. Each turn belongs to one running setup: the
model is pinned to the user's tab, limited to the page tools plus the offer's
own tools, and told the steps the user agreed to.

## Methods

- `new SiteSetupMode({ runFor })`: `runFor(conversationId)` answers the
  [AgentSetupRun](AgentSetupRun.md) that owns the conversation, or `null`.
- `descriptor()`: the entry for
  [ChatModeRegistry](../llm-server/chat/ChatModeRegistry.md):
  `{ id: 'site-setup', label, description, requirements: ['llm'], hidden: true, agent: true, choices: false, buildTurn }`.
- `buildTurn({ conversationId, modelRef })`: for a live run,
  `{ systemPrompt, temperature: 0.2, agent: true, tools, allowedTools, workTabId, agentBudget: { maxIterations: 30 }, modelRef }`.
  `tools` and the prompt come from the run's `turn()`; `allowedTools` is
  `PAGE_TOOLS` without the names the offer withholds (`turn().withheld`), plus
  the offer's tool names; `workTabId` is the run's tab. For a
  conversation whose run is over: `{ systemPrompt: NO_RUN, agent: true, allowedTools: [], noBrowser: true, modelRef }`.
- `SiteSetupMode.PAGE_TOOLS`: `observe_page`, `click`, `click_at`, `locate`,
  `type`, `fill_form`, `press_key`, `scroll`, `select_option`, `set_date`,
  `set_slider`, `get_source`, `screenshot`, `wait_for`, `get_element`,
  `extract_data`, `collect_list`, `navigate`.

## Why

- `workTabId` is the pin that keeps the work in the user's own tab instead of a
  blank working tab.
- No `create_tab` in the tool list: a setup stays in the tab the user is
  watching.
- The mode is `hidden`: its conversations are made by the island's Start
  button, never from the mode picker.
- Core registers the mode ([SiteSetupService](SiteSetupService.md)), so an
  add-on only supplies steps, guidance and tools. It cannot widen what the
  model may touch.
